import React, { useMemo, useState } from "react";
import { COMMON_CATEGORY, commonElementList } from "./lowcode/commonElements";
import { deepClone } from "./lowcode/clone";
import { makeId } from "./lowcode/id";
import type { BackendElementListPayload, CommonElementDefinition, FormElement } from "./lowcode/types";
import { renderElementPreview } from "./lowcode/render";

type Selected =
  | { kind: "none" }
  | { kind: "element"; id: string };

type PageInfo = {
  id: string;
  name: string;
  createTime: string;
  status: "draft" | "published";
};

type BusinessProcessNode = {
  id: string;
  name: string;
  order: number;
  forms: string[]; // 关联的信息库表单ID列表
};

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  const next = arr.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}

function toBackendPayload(formName: string, elements: FormElement[]): BackendElementListPayload {
  const elementList: CommonElementDefinition[] = elements.map((el, index) => {
    const { id: _id, ...rest } = el;
    // 为每个元素添加序号标识
    return {
      ...rest,
      props: {
        ...(rest as any).props,
        order: index + 1 // 添加序号，从1开始
      }
    } as any;
  });
  return { name: formName, elementList };
}

export function App() {
  const [currentPage, setCurrentPage] = useState<"list" | "editor" | "business-process">("list");
  const [formName, setFormName] = useState<string>("未命名表单");
  const [elements, setElements] = useState<FormElement[]>([]);
  const [selected, setSelected] = useState<Selected>({ kind: "none" });
  const [previewValues, setPreviewValues] = useState<Record<string, unknown>>({});
  const [infoLibraryList, setInfoLibraryList] = useState<PageInfo[]>([
    { id: "1", name: "用户信息表", createTime: "2024-01-15 10:30:00", status: "published" },
    { id: "2", name: "产品登记表", createTime: "2024-01-16 14:20:00", status: "draft" },
    { id: "3", name: "订单信息表", createTime: "2024-01-17 09:15:00", status: "published" }
  ]);
  const [businessProcessNodes, setBusinessProcessNodes] = useState<BusinessProcessNode[]>([
    { id: "node1", name: "工程立项", order: 1, forms: [] },
    { id: "node2", name: "工程施工", order: 2, forms: [] },
    { id: "node3", name: "工程验收", order: 3, forms: [] },
    { id: "node4", name: "工程归档", order: 4, forms: [] }
  ]);
  const [nodeSearchKeywords, setNodeSearchKeywords] = useState<Record<string, string>>({});

  const selectedEl = useMemo(() => {
    if (selected.kind !== "element") return null;
    return elements.find((e) => e.id === selected.id) ?? null;
  }, [elements, selected]);

  const json = useMemo(() => JSON.stringify(toBackendPayload(formName, elements), null, 2), [formName, elements]);

  function addElement(def: CommonElementDefinition) {
    const el: FormElement = { id: makeId("el"), ...deepClone(def) } as FormElement;
    setElements((prev) => [...prev, el]);
    setSelected({ kind: "element", id: el.id });
  }

  function removeElement(id: string) {
    setElements((prev) => prev.filter((e) => e.id !== id));
    setSelected((s) => (s.kind === "element" && s.id === id ? { kind: "none" } : s));
    setPreviewValues((prev) => {
      const { [id]: _omit, ...rest } = prev;
      return rest;
    });
  }

  function updateSelectedProps(patch: Record<string, unknown>) {
    if (!selectedEl) return;
    setElements((prev) =>
      prev.map((e) => (e.id === selectedEl.id ? ({ ...e, props: { ...(e as any).props, ...patch } } as any) : e))
    );
  }

  async function copyJson() {
    await navigator.clipboard.writeText(json);
  }

  function handleSave() {
    const payload = toBackendPayload(formName, elements);
    console.log("暂存表单:", payload);
    
    // 创建模态框显示JSON内容
    const jsonStr = JSON.stringify(payload, null, 2);
    const modalHtml = `
      <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 9999;">
        <div style="background: white; padding: 24px; border-radius: 8px; max-width: 800px; width: 90%; max-height: 80vh; overflow: auto; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          <h3 style="margin: 0 0 16px 0; color: #333;">表单暂存 - JSON数据</h3>
          <pre style="background: #282c34; color: #abb2bf; padding: 16px; border-radius: 4px; font-family: 'Consolas', 'Monaco', monospace; font-size: 13px; white-space: pre-wrap; word-break: break-all; max-height: 60vh; overflow: auto; border: 1px solid #e0e0e0; line-height: 1.5;">${jsonStr.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
          <div style="margin-top: 16px; text-align: right;">
            <button onclick="this.closest('div[style*=\'fixed\']').remove()" style="padding: 8px 16px; background: #1890ff; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 8px;">关闭</button>
          </div>
        </div>
      </div>
    `;
    
    const modal = document.createElement('div');
    modal.innerHTML = modalHtml;
    document.body.appendChild(modal.firstElementChild as HTMLElement);
    
    alert(`表单 "${formName}" 已暂存！\n\n包含 ${elements.length} 个元素`);
  }

  function handlePublish() {
    const payload = toBackendPayload(formName, elements);
    console.log("发布表单:", payload);
    
    // 创建模态框显示JSON内容
    const jsonStr = JSON.stringify(payload, null, 2);
    const modalHtml = `
      <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 9999;">
        <div style="background: white; padding: 24px; border-radius: 8px; max-width: 800px; width: 90%; max-height: 80vh; overflow: auto; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          <h3 style="margin: 0 0 16px 0; color: #333;">表单发布 - JSON数据</h3>
          <pre style="background: #282c34; color: #abb2bf; padding: 16px; border-radius: 4px; font-family: 'Consolas', 'Monaco', monospace; font-size: 13px; white-space: pre-wrap; word-break: break-all; max-height: 60vh; overflow: auto; border: 1px solid #e0e0e0; line-height: 1.5;">${jsonStr.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
          <div style="margin-top: 16px; text-align: right;">
            <button onclick="this.closest('div[style*=\'fixed\']').remove()" style="padding: 8px 16px; background: #52c41a; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 8px;">关闭</button>
          </div>
        </div>
      </div>
    `;
    
    const modal = document.createElement('div');
    modal.innerHTML = modalHtml;
    document.body.appendChild(modal.firstElementChild as HTMLElement);
    
    alert(`表单 "${formName}" 已发布！\n\n包含 ${elements.length} 个元素`);
  }

  function handleCreateNew() {
    setFormName("未命名表单");
    setElements([]);
    setSelected({ kind: "none" });
    setPreviewValues({});
    setCurrentPage("editor");
  }

  function handleEditInfo(id: string) {
    const info = infoLibraryList.find((item) => item.id === id);
    if (info) {
      setFormName(info.name);
      setCurrentPage("editor");
    }
  }

  function handleBackToList() {
    setCurrentPage("list");
  }

  function handleRolePermission(id: string) {
    const info = infoLibraryList.find((item) => item.id === id);
    if (info) {
      console.log("配置角色权限:", info.name);
      alert(`正在为 "${info.name}" 配置角色权限`);
    }
  }

  function handleBusinessProcess() {
    setCurrentPage("business-process");
  }

  function handleAddFormToNode(nodeId: string, formId: string) {
    setBusinessProcessNodes((prev) =>
      prev.map((node) => {
        if (node.id === nodeId && !node.forms.includes(formId)) {
          return { ...node, forms: [...node.forms, formId] };
        }
        return node;
      })
    );
  }

  function handleRemoveFormFromNode(nodeId: string, formId: string) {
    setBusinessProcessNodes((prev) =>
      prev.map((node) => {
        if (node.id === nodeId) {
          return { ...node, forms: node.forms.filter((id) => id !== formId) };
        }
        return node;
      })
    );
  }

  function getFormNameById(formId: string) {
    const form = infoLibraryList.find((item) => item.id === formId);
    return form ? form.name : "未知表单";
  }

  function handleAddBusinessNode() {
    const newNode: BusinessProcessNode = {
      id: `node${Date.now()}`,
      name: `新节点 ${businessProcessNodes.length + 1}`,
      order: businessProcessNodes.length + 1,
      forms: []
    };
    setBusinessProcessNodes((prev) => [...prev, newNode]);
  }

  function handleRemoveBusinessNode(nodeId: string) {
    setBusinessProcessNodes((prev) => {
      const filtered = prev.filter((node) => node.id !== nodeId);
      // 重新排序
      return filtered.map((node, index) => ({
        ...node,
        order: index + 1
      }));
    });
  }

  function handleUpdateNodeName(nodeId: string, newName: string) {
    setBusinessProcessNodes((prev) =>
      prev.map((node) => (node.id === nodeId ? { ...node, name: newName } : node))
    );
  }

  function handleMoveNodeUp(nodeId: string) {
    setBusinessProcessNodes((prev) => {
      const index = prev.findIndex((node) => node.id === nodeId);
      if (index <= 0) return prev;
      const newNodes = [...prev];
      [newNodes[index - 1], newNodes[index]] = [newNodes[index], newNodes[index - 1]];
      // 重新排序
      return newNodes.map((node, idx) => ({ ...node, order: idx + 1 }));
    });
  }

  function handleMoveNodeDown(nodeId: string) {
    setBusinessProcessNodes((prev) => {
      const index = prev.findIndex((node) => node.id === nodeId);
      if (index < 0 || index >= prev.length - 1) return prev;
      const newNodes = [...prev];
      [newNodes[index], newNodes[index + 1]] = [newNodes[index + 1], newNodes[index]];
      // 重新排序
      return newNodes.map((node, idx) => ({ ...node, order: idx + 1 }));
    });
  }

  function handleSearchKeywordChange(nodeId: string, keyword: string) {
    setNodeSearchKeywords((prev) => ({
      ...prev,
      [nodeId]: keyword
    }));
  }

  function getFilteredForms(nodeId: string) {
    const keyword = nodeSearchKeywords[nodeId] || "";
    if (!keyword.trim()) {
      return infoLibraryList;
    }
    return infoLibraryList.filter((form) => form.name.toLowerCase().includes(keyword.toLowerCase()));
  }

  function handleSaveBusinessProcess() {
    console.log("暂存业务流程节点配置:", businessProcessNodes);
    alert(`业务流程节点配置已暂存！\n共 ${businessProcessNodes.length} 个节点`);
  }

  function handlePublishBusinessProcess() {
    console.log("发布业务流程节点配置:", businessProcessNodes);
    alert(`业务流程节点配置已发布！\n共 ${businessProcessNodes.length} 个节点`);
  }

  return (
    <div className="page">
      {currentPage === "list" ? (
        <div className="layout" style={{ height: "100vh" }}>
          <aside className="panel" style={{ width: "200px" }}>
            <div className="panelTitle">菜单</div>
            <div style={{ padding: "16px" }}>
              <button
                className="btn"
                style={{ width: "100%", marginBottom: "8px", textAlign: "left" }}
                onClick={() => setCurrentPage("list")}
              >
                信息库表单定义
              </button>
              <button
                className="btn"
                style={{ width: "100%", marginBottom: "8px", textAlign: "left" }}
                onClick={handleBusinessProcess}
              >
                业务流程节点配置
              </button>
            </div>
          </aside>

          <main className="panel" style={{ flex: 1 }}>
            <div className="panelTitle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>信息库表单定义列表</span>
              <button className="btn primary" onClick={handleCreateNew}>
                新建信息库表单定义
              </button>
            </div>
            <div style={{ padding: "16px" }}>
              {infoLibraryList.length === 0 ? (
                <div className="empty">暂无信息库定义</div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #e0e0e0" }}>
                      <th style={{ padding: "12px", textAlign: "left" }}>名称</th>
                      <th style={{ padding: "12px", textAlign: "left" }}>创建时间</th>
                      <th style={{ padding: "12px", textAlign: "left" }}>状态</th>
                      <th style={{ padding: "12px", textAlign: "left" }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {infoLibraryList.map((item) => (
                      <tr key={item.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                        <td style={{ padding: "12px" }}>{item.name}</td>
                        <td style={{ padding: "12px" }}>{item.createTime}</td>
                        <td style={{ padding: "12px" }}>
                          <span
                            style={{
                              padding: "4px 8px",
                              borderRadius: "4px",
                              fontSize: "12px",
                              backgroundColor: item.status === "published" ? "#52c41a" : "#faad14",
                              color: "white"
                            }}
                          >
                            {item.status === "published" ? "已发布" : "草稿"}
                          </span>
                        </td>
                        <td style={{ padding: "12px" }}>
                          <button className="btn" onClick={() => handleEditInfo(item.id)} style={{ marginRight: "8px" }}>
                            编辑
                          </button>
                          <button className="btn" onClick={() => handleRolePermission(item.id)}>
                            角色权限配置
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </main>
        </div>
      ) : currentPage === "business-process" ? (
        <div className="layout" style={{ height: "100vh" }}>
          <aside className="panel" style={{ width: "200px" }}>
            <div className="panelTitle">菜单</div>
            <div style={{ padding: "16px" }}>
              <button
                className="btn"
                style={{ width: "100%", marginBottom: "8px", textAlign: "left" }}
                onClick={() => setCurrentPage("list")}
              >
                信息库表单定义
              </button>
              <button
                className="btn"
                style={{ width: "100%", marginBottom: "8px", textAlign: "left" }}
                onClick={handleBusinessProcess}
              >
                业务流程节点配置
              </button>
            </div>
          </aside>

          <main className="panel" style={{ flex: 1 }}>
            <div className="panelTitle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>业务流程节点配置</span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button className="btn primary" onClick={handleAddBusinessNode}>
                  添加节点
                </button>
                <button className="btn primary" onClick={handleSaveBusinessProcess}>
                  暂存
                </button>
                <button className="btn primary" onClick={handlePublishBusinessProcess}>
                  发布
                </button>
              </div>
            </div>
            <div style={{ padding: "16px" }}>
              {businessProcessNodes.map((node) => (
                <div key={node.id} style={{ marginBottom: "24px", border: "1px solid #e0e0e0", borderRadius: "8px", padding: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
                      <span style={{ 
                        backgroundColor: "#1890ff", 
                        color: "white", 
                        padding: "4px 12px", 
                        borderRadius: "4px",
                        marginRight: "12px",
                        fontWeight: "bold"
                      }}>
                        {node.order}
                      </span>
                      <input
                        className="input"
                        value={node.name}
                        onChange={(e) => handleUpdateNodeName(node.id, e.target.value)}
                        style={{ fontSize: "18px", fontWeight: "bold", border: "none", borderBottom: "1px dashed #ccc" }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button 
                        className="btn"
                        disabled={node.order === 1}
                        onClick={() => handleMoveNodeUp(node.id)}
                        title="上移"
                      >
                        ↑ 上移
                      </button>
                      <button 
                        className="btn"
                        disabled={node.order === businessProcessNodes.length}
                        onClick={() => handleMoveNodeDown(node.id)}
                        title="下移"
                      >
                        ↓ 下移
                      </button>
                      <button 
                        className="btn"
                        style={{ color: "#ff4d4f" }}
                        onClick={() => handleRemoveBusinessNode(node.id)}
                      >
                        删除节点
                      </button>
                    </div>
                  </div>
                  
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {node.forms.length > 0 && (
                        node.forms.map((formId) => (
                          <span
                            key={formId}
                            style={{
                              padding: "4px 12px",
                              backgroundColor: "#f0f0f0",
                              borderRadius: "4px",
                              fontSize: "14px",
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              color: "#333",
                              fontWeight: "500"
                            }}
                          >
                            {getFormNameById(formId)}
                            <button
                              className="btn"
                              style={{ padding: "2px 6px", fontSize: "12px" }}
                              onClick={() => handleRemoveFormFromNode(node.id, formId)}
                            >
                              ×
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ fontSize: "14px", color: "#666", marginBottom: "8px" }}>添加表单：</div>
                    <input
                      className="input"
                      placeholder="搜索表单名称..."
                      value={nodeSearchKeywords[node.id] || ""}
                      onChange={(e) => handleSearchKeywordChange(node.id, e.target.value)}
                      style={{ width: "100%", marginBottom: "8px" }}
                    />
                    <div style={{ maxHeight: "200px", overflowY: "auto", border: "1px solid #e0e0e0", borderRadius: "4px", backgroundColor: "#fafafa" }}>
                      {getFilteredForms(node.id).length === 0 ? (
                        <div style={{ padding: "12px", textAlign: "center", color: "#999" }}>暂无匹配的表单</div>
                      ) : (
                        getFilteredForms(node.id).map((form) => (
                          <div
                            key={form.id}
                            style={{
                              padding: "8px 12px",
                              borderBottom: "1px solid #e0e0e0",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              cursor: node.forms.includes(form.id) ? "not-allowed" : "pointer",
                              opacity: node.forms.includes(form.id) ? 0.5 : 1,
                              backgroundColor: node.forms.includes(form.id) ? "#f0f0f0" : "#fafafa"
                            }}
                            onClick={() => {
                              if (!node.forms.includes(form.id)) {
                                handleAddFormToNode(node.id, form.id);
                              }
                            }}
                          >
                            <span style={{ color: "#333", fontWeight: "500" }}>{form.name}</span>
                            {node.forms.includes(form.id) ? (
                              <span style={{ fontSize: "12px", color: "#52c41a" }}>✓ 已添加</span>
                            ) : (
                              <button className="btn" style={{ padding: "2px 8px", fontSize: "12px", color: "#1890ff" }}>
                                + 添加
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      ) : (
    <div className="page">
      <header className="topbar">
        <div className="brand">信息库表单配置</div>
        <div className="actions">
          <button className="btn" onClick={handleBackToList} style={{ marginRight: "8px" }}>
            返回列表
          </button>
          <label style={{ marginRight: "8px", fontWeight: "bold" }}>表单名称：</label>
          <input
            className="input"
            style={{ marginRight: "8px", width: "200px" }}
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="表单名称"
          />
          <button className="btn primary" onClick={handleSave}>
            暂存
          </button>
          <button className="btn primary" onClick={handlePublish}>
            发布
          </button>
          <button className="btn" onClick={() => setElements([])}>
            清空画布
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="panel">
          <div className="panelTitle">
            {COMMON_CATEGORY.name}（{COMMON_CATEGORY.code}）
          </div>
          <div className="library">
            {commonElementList.map((def) => (
              <button key={def.type} className="card" onClick={() => addElement(def)}>
                <div className="cardTitle">{def.props.label}</div>
                <div className="cardMeta">{def.type}</div>
              </button>
            ))}
          </div>
        </aside>

        <main className="panel">
          <div className="panelTitle">表单画布</div>
          {elements.length === 0 ? (
            <div className="empty">从左侧点击一个组件添加到画布</div>
          ) : (
            <div className="canvas">
              {elements.map((el, idx) => {
                const isSelected = selected.kind === "element" && selected.id === el.id;
                const value = previewValues[el.id];
                return (
                  <div
                    key={el.id}
                    className={`row ${isSelected ? "selected" : ""}`}
                    onClick={() => setSelected({ kind: "element", id: el.id })}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="rowHead">
                      <div className="rowLabel">
                        {el.props.label}
                        {(el.props as any).required ? <span className="req">*</span> : null}
                      </div>
                      <div className="rowOps" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="iconBtn"
                          disabled={idx === 0}
                          onClick={() => setElements((prev) => moveItem(prev, idx, idx - 1))}
                          title="上移"
                        >
                          ↑
                        </button>
                        <button
                          className="iconBtn"
                          disabled={idx === elements.length - 1}
                          onClick={() => setElements((prev) => moveItem(prev, idx, idx + 1))}
                          title="下移"
                        >
                          ↓
                        </button>
                        <button className="iconBtn danger" onClick={() => removeElement(el.id)} title="删除">
                          删除
                        </button>
                      </div>
                    </div>
                    <div className="rowBody">
                      {renderElementPreview(el, value, (next) =>
                        setPreviewValues((prev) => ({ ...prev, [el.id]: next }))
                      )}
                      {(el.props as any).tips ? <div className="tips">{(el.props as any).tips}</div> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        <aside className="panel">
          <div className="panelTitle">属性</div>
          {selectedEl ? (
            <div className="props">
              <div className="field">
                <div className="fieldLabel">类型</div>
                <div className="fieldValue">
                  <code>{selectedEl.type}</code>
                </div>
              </div>

              <div className="field">
                <div className="fieldLabel">label</div>
                <input
                  className="input"
                  value={selectedEl.props.label}
                  onChange={(e) => updateSelectedProps({ label: e.target.value })}
                />
              </div>

              <div className="field">
                <div className="fieldLabel">placeholder</div>
                <input
                  className="input"
                  value={selectedEl.props.placeholder}
                  onChange={(e) => updateSelectedProps({ placeholder: e.target.value })}
                />
              </div>

              {"tips" in selectedEl.props ? (
                <div className="field">
                  <div className="fieldLabel">tips</div>
                  <input
                    className="input"
                    value={selectedEl.props.tips}
                    onChange={(e) => updateSelectedProps({ tips: e.target.value })}
                  />
                </div>
              ) : null}

              {"maxLength" in selectedEl.props ? (
                <div className="field">
                  <div className="fieldLabel">maxLength</div>
                  <input
                    className="input"
                    type="number"
                    value={selectedEl.props.maxLength}
                    onChange={(e) => updateSelectedProps({ maxLength: Number(e.target.value || 0) })}
                  />
                </div>
              ) : null}

              {"length" in selectedEl.props ? (
                <div className="field">
                  <div className="fieldLabel">length</div>
                  <input
                    className="input"
                    type="number"
                    value={selectedEl.props.length}
                    onChange={(e) => updateSelectedProps({ length: Number(e.target.value || 0) })}
                  />
                </div>
              ) : null}

              {"required" in selectedEl.props ? (
                <div className="field">
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={selectedEl.props.required}
                      onChange={(e) => updateSelectedProps({ required: e.target.checked })}
                    />
                    required
                  </label>
                </div>
              ) : null}

              {"readOnly" in selectedEl.props ? (
                <div className="field">
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={selectedEl.props.readOnly}
                      onChange={(e) => updateSelectedProps({ readOnly: e.target.checked })}
                    />
                    readOnly
                  </label>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="empty">点击画布中的一个组件来编辑属性</div>
          )}
        </aside>
      </div>
    </div>
      )}
    </div>
  );
}

