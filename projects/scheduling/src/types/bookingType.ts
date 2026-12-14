export enum CloudVideoPlatformBookingType {
  TELEPHONE = 'TELCVP',
  VIDEO = 'VIDCVP'
}

export interface TelephoneCloudVideoPlatformBookingDetails {
  telephoneNumber: string;
  pin: string;
}

export interface VideoCloudVideoPlatformBookingDetails {
  joiningLink: string;
  pin: string;
}

export type BookingTypeDetails =
  | TelephoneCloudVideoPlatformBookingDetails
  | VideoCloudVideoPlatformBookingDetails;

export interface TelephoneCloudVideoPlatformBooking {
  bookingType: CloudVideoPlatformBookingType.TELEPHONE;
  bookingTypeDetails: TelephoneCloudVideoPlatformBookingDetails;
}

export interface VideoCloudVideoPlatformBooking {
  bookingType: CloudVideoPlatformBookingType.VIDEO;
  bookingTypeDetails: VideoCloudVideoPlatformBookingDetails;
}

export type CloudVideoPlatformBooking =
  | TelephoneCloudVideoPlatformBooking
  | VideoCloudVideoPlatformBooking;
