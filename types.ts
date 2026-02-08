export interface RecordItem {
  id: string;
  fullName: string;
  motherName?: string; // اسم الأم
  birthDate?: string; // المواليد
  recordNumber: string; // رقم القيد
  registryNumber: string; // رقم السجل
  createdAt: string;
}

export interface FormData {
  fullName: string;
  motherName?: string;
  birthDate?: string;
  recordNumber: string;
  registryNumber: string;
}