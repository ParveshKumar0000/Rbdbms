
export interface Labor {
  id: string;
  name: string;
  upiId: string;
  phoneNo: string;
  photo?: string; // Base64 string
  barcode: string;
}

export interface Stage {
  id: string;
  name: string; // e.g., "Shoulder", "Side", "Neck"
  rate: number;
}

export interface Lot {
  id: string;
  designName: string;
  date: string;
  stages: Stage[];
}

export interface ProductionLog {
  id: string;
  laborId: string;
  lotId: string;
  stageId: string;
  pieces: number;
  rate: number; // Rate at time of entry
  timestamp: string;
  isPaid: boolean;
  paymentId?: string;
}

export interface PaymentRecord {
  id: string;
  laborId: string;
  amount: number;
  timestamp: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  logIds: string[]; // IDs of ProductionLogs settled in this payment
}
