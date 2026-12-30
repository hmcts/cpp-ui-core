import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ErrorMessageConfig,
  PdkCore,
  PdkForm,
  PdkGrid,
  PdkInput,
  PdkSelectComponent,
  PdkTextInput,
  SelectOption
} from '@cpp/pdk';
import { CloudVideoPlatformBooking, CloudVideoPlatformBookingType } from '../../types';

export const NO_BOOKING_TYPE = '';

export type CloudVideoPlatformBookingTypeSelection =
  | CloudVideoPlatformBookingType
  | typeof NO_BOOKING_TYPE;

const bookingTypeOptions: SelectOption<CloudVideoPlatformBookingTypeSelection>[] = [
  { value: NO_BOOKING_TYPE, label: 'No booking type' },
  { value: CloudVideoPlatformBookingType.VIDEO, label: 'Video - CVP' },
  { value: CloudVideoPlatformBookingType.TELEPHONE, label: 'Telephone - CVP' }
];

const telephoneNumberErrorMessages: ErrorMessageConfig[] = [
  { rule: 'required', message: 'Enter the telephone number' }
];

const joiningLinkErrorMessages: ErrorMessageConfig[] = [
  { rule: 'required', message: 'Enter the video link' }
];

const pinErrorMessages: ErrorMessageConfig[] = [
  { rule: 'required', message: 'Enter the access code (PIN)' }
];

@Component({
  selector: 'cloud-video-platform-booking-type',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PdkCore, PdkForm, PdkGrid, PdkSelectComponent, PdkTextInput, PdkInput],
  templateUrl: './cloud-video-platform-booking-type.component.html'
})
export class CloudVideoPlatformBookingTypeComponent {
  readonly bookingType = signal<CloudVideoPlatformBookingTypeSelection>(NO_BOOKING_TYPE);
  readonly telephoneNumber = signal('');
  readonly joiningLink = signal('');
  readonly pin = signal('');

  readonly booking = computed((): CloudVideoPlatformBooking | undefined => {
    switch (this.bookingType()) {
      case CloudVideoPlatformBookingType.TELEPHONE:
        return {
          bookingType: CloudVideoPlatformBookingType.TELEPHONE,
          bookingTypeDetails: { telephoneNumber: this.telephoneNumber(), pin: this.pin() }
        };
      case CloudVideoPlatformBookingType.VIDEO:
        return {
          bookingType: CloudVideoPlatformBookingType.VIDEO,
          bookingTypeDetails: { joiningLink: this.joiningLink(), pin: this.pin() }
        };
      default:
        return undefined;
    }
  });

  readonly bookingTypeOptions = bookingTypeOptions;
  readonly bookingTypes = CloudVideoPlatformBookingType;
  readonly noBookingType = NO_BOOKING_TYPE;
  readonly telephoneNumberErrorMessages = telephoneNumberErrorMessages;
  readonly joiningLinkErrorMessages = joiningLinkErrorMessages;
  readonly pinErrorMessages = pinErrorMessages;

  changeBookingType(bookingType: CloudVideoPlatformBookingTypeSelection): void {
    this.bookingType.set(bookingType);
    this.telephoneNumber.set('');
    this.joiningLink.set('');
    this.pin.set('');
  }
}
