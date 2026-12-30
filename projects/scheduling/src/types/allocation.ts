import { HearingType } from '@cpp/reference-data';
import { HearingSlot, HearingSlotAllocation, SearchHearingSlotsParams } from './hearingSlot';
import { BookingTypeDetails, CloudVideoPlatformBookingType } from './bookingType';

export type AllocationsFormConfigField =
  | 'hearingType'
  | 'bookingType'
  | 'sendNotificationToParties';

export interface SchedulingSlotAllocationSubmit {
  hearingSlotAllocations: HearingSlotAllocation[];
  sendNotificationToParties?: boolean;
  hearingType?: HearingType;
  bookingType?: CloudVideoPlatformBookingType;
  bookingTypeDetails?: BookingTypeDetails;
}

export interface AllocationsFormConfig {
  formFields: AllocationsFormConfigField[];
}

export interface Allocation {
  params: SearchHearingSlotsParams | null;
  totalResults: number;
  hearingSlots: HearingSlot[];
}
