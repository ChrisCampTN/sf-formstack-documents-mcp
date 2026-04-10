export interface WebmMapping {
  Id: string;
  Name: string;
  webm__Salesforce_Object_Name__c: string;
  webm__Webmerge_Document_Id__c: string | null;
  webm__Webmerge_Document_Key__c: string | null;
  webm__Webmerge_Document_Name__c: string | null;
  webm__Webmerge_Document_Type__c: string | null;
  webm__Active__c: boolean;
  webm__Autogenerate__c: boolean;
  webm__Evaluation_Criteria__c: string | null;
  webm__Filter__c: boolean;
  webm__Save_Attachment__c: boolean;
  webm__Save_File__c: boolean;
  webm__Download_File__c: boolean;
  webm__Test_Mode__c: boolean;
  webm__Preview__c: boolean;
  webm__Post_to_Chatter__c: boolean;
  webm__Batch__c: boolean;
}

export interface WebmFieldMapping {
  Id: string;
  Name: string;
  webm__Webmerge_Mapping__c: string;
  webm__Salesforce_Field_Id__c: string | null;
  webm__Salesforce_Field_Name__c: string | null;
  webm__Webmerge_Field_Id__c: string | null;
  webm__Webmerge_Field_Name__c: string | null;
  webm__isChildRelationship__c: boolean;
  webm__Text_Input_Label__c: string | null;
  webm__Text_Input_Options__c: string | null;
  webm__Text_Input_Required__c: boolean;
}

export interface WebmMappingCriteria {
  Id: string;
  webm__Webmerge_Mapping__c: string;
  webm__Field__c: string | null;
  webm__Operator__c: string | null;
  webm__Value__c: string | null;
}

export interface SfFieldDescribe {
  name: string;
  label: string;
  type: string;
  length: number;
  nillable: boolean;
  referenceTo: string[];
  relationshipName: string | null;
  custom: boolean;
}

export interface SfObjectDescribe {
  name: string;
  label: string;
  fields: SfFieldDescribe[];
  childRelationships: SfChildRelationship[];
}

export interface SfChildRelationship {
  childSObject: string;
  field: string;
  relationshipName: string | null;
}

export interface SoqlQueryResult<T = Record<string, unknown>> {
  totalSize: number;
  done: boolean;
  records: T[];
}
