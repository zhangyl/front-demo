export type ElementType = "SingleText" | "MultiText" | "NumberText" | "SingleDate";

export type CommonElementDefinition =
  | {
      type: "SingleText";
      props: {
        tips: string;
        label: string;
        length: number;
        readOnly: boolean;
        required: boolean;
        maxLength: number;
        placeholder: string;
      };
    }
  | {
      type: "MultiText";
      props: {
        tips: string;
        label: string;
        length: number;
        readOnly: boolean;
        required: boolean;
        maxLength: number;
        placeholder: string;
      };
    }
  | {
      type: "NumberText";
      props: {
        label: string;
        readOnly: boolean;
        required: boolean;
        placeholder: string;
      };
    }
  | {
      type: "SingleDate";
      props: {
        tips: string;
        label: string;
        readOnly: boolean;
        required: boolean;
        placeholder: string;
      };
    };

export type FormElement = CommonElementDefinition & {
  id: string;
};

export type BackendElementListPayload = {
  name: string;
  elementList: Array<CommonElementDefinition>;
};

