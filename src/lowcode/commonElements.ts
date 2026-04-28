import type { CommonElementDefinition } from "./types";

export const COMMON_CATEGORY = {
  code: "common",
  name: "常用元素"
} as const;

export const commonElementList: Array<CommonElementDefinition> = [
  {
    type: "SingleText",
    props: {
      tips: "请输入文本",
      label: "单行文本",
      length: 50,
      readOnly: false,
      required: false,
      maxLength: 100,
      placeholder: "单行文本"
    }
  },
  {
    type: "MultiText",
    props: {
      tips: "请输入文本",
      label: "多行文本",
      length: 300,
      readOnly: false,
      required: false,
      maxLength: 3000,
      placeholder: "请输入文本"
    }
  },
  {
    type: "NumberText",
    props: {
      label: "数字",
      readOnly: false,
      required: false,
      placeholder: "请输入数字"
    }
  },
  {
    type: "SingleDate",
    props: {
      tips: "请选择日期",
      label: "日期",
      readOnly: false,
      required: false,
      placeholder: "请选择日期"
    }
  }
];

