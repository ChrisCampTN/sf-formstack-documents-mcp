export interface FormstackDocument {
  id: number;
  key: string;
  name: string;
  type: string;
  output: string;
  size_width: string;
  size_height: string;
  active: boolean;
  url: string;
  notification_emails: string;
  folder_id: number;
}

export interface FormstackDocumentField {
  id: number;
  key: string;
  name: string;
}

export interface FormstackRoute {
  id: number;
  key: string;
  name: string;
  url: string;
}

export interface FormstackRouteRule {
  id: number;
  document_id: number;
  document_name: string;
  conditions: FormstackRouteCondition[];
}

export interface FormstackRouteCondition {
  field: string;
  operator: string;
  value: string;
}

export interface FormstackDelivery {
  id: number;
  type: string;
  name: string;
  action: string;
}
