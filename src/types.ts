export interface ProjectFiles {
  [filePath: string]: string;
}

export interface MiniProgramTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  files: ProjectFiles;
}

export interface ConsoleLog {
  type: 'log' | 'info' | 'error' | 'success' | 'event';
  message: string;
  timestamp: string;
  id: string;
}

export interface WXMLNode {
  type: string;
  tagName: string;
  attributes: Record<string, string>;
  children: WXMLNode[];
  textContent?: string;
}

export interface MockEndpoint {
  id: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  statusCode: number;
  responseBody: string;
  description?: string;
  enabled: boolean;
}
