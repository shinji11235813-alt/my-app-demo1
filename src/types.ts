export interface Staff {
  id: number;
  name: string;
  gender: string;
  employment_type: string;
  qualifications: string;
  available_days: string; // JSON string of days [0,1,2,3,4,5,6]
  available_hours: string;
  max_days_per_month: number;
  max_hours_per_week: number;
  max_consecutive_days: number;
  can_drive: number;
  can_bath_assist: number;
  can_training_assist: number;
  is_leader: number;
  can_floor: number;
  can_record: number;
  fixed_holidays: string; // JSON string of dates
  remarks: string;
}

export interface HolidayRequest {
  id: number;
  staff_id: number;
  date: string;
}

export interface MonthlyShift {
  id: number;
  staff_id: number;
  date: string;
  shift_code: string; // References shift_type_master.code or 'OFF'
}

export interface WeeklyTask {
  id: number;
  staff_id: number;
  date: string;
  task_name: string;
}

export interface ShiftTypeMaster {
  id: number;
  code: string;
  start_time: string;
  end_time: string;
  category: string;
  is_weekly_target: number;
}

export interface TaskMaster {
  id: number;
  category: string;
  name: string;
  required_count: number;
  capable_staff_ids: string; // JSON array
  allowed_shift_codes: string; // JSON array
  mandatory_conditions: string;
  priority_conditions: string;
  remarks: string;
}
