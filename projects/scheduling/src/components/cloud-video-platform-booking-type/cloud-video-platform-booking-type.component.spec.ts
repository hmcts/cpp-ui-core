import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CloudVideoPlatformBookingType } from '../../types';
import {
  CloudVideoPlatformBookingTypeComponent,
  NO_BOOKING_TYPE
} from './cloud-video-platform-booking-type.component';

describe('CloudVideoPlatformBookingTypeComponent', () => {
  let fixture: ComponentFixture<CloudVideoPlatformBookingTypeComponent>;
  let component: CloudVideoPlatformBookingTypeComponent;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [CloudVideoPlatformBookingTypeComponent]
    });

    fixture = TestBed.createComponent(CloudVideoPlatformBookingTypeComponent);
    component = fixture.componentInstance;

    await render();
  });

  describe('No booking type', () => {
    it('is selected by default and shows no Cloud Video Platform fields', () => {
      expect(component.bookingType()).toBe(NO_BOOKING_TYPE);
      expect(fixture).toMatchSnapshot();
    });

    it('gives no booking', () => {
      expect(component.booking()).toBeUndefined();
    });
  });

  describe('Telephone - CVP', () => {
    beforeEach(async () => {
      component.changeBookingType(CloudVideoPlatformBookingType.TELEPHONE);
      await render();
    });

    it('shows the telephone number and PIN fields, but not the video link', () => {
      expect(fixture).toMatchSnapshot();
    });

    it('gives the telephone number and PIN entered', () => {
      component.telephoneNumber.set('01632 960000');
      component.pin.set('123456');

      expect(component.booking()).toEqual({
        bookingType: CloudVideoPlatformBookingType.TELEPHONE,
        bookingTypeDetails: { telephoneNumber: '01632 960000', pin: '123456' }
      });
    });
  });

  describe('Video - CVP', () => {
    beforeEach(async () => {
      component.changeBookingType(CloudVideoPlatformBookingType.VIDEO);
      await render();
    });

    it('shows the video link and PIN fields, but not the telephone number', () => {
      expect(fixture).toMatchSnapshot();
    });

    it('gives the video link and PIN entered', () => {
      component.joiningLink.set('https://join.example.test/hearing');
      component.pin.set('123456');

      expect(component.booking()).toEqual({
        bookingType: CloudVideoPlatformBookingType.VIDEO,
        bookingTypeDetails: { joiningLink: 'https://join.example.test/hearing', pin: '123456' }
      });
    });
  });

  describe('changing the booking type', () => {
    beforeEach(() => {
      component.changeBookingType(CloudVideoPlatformBookingType.TELEPHONE);
      component.telephoneNumber.set('01632 960000');
      component.pin.set('123456');
    });

    it('clears the Telephone - CVP values when "No booking type" is chosen', () => {
      component.changeBookingType(NO_BOOKING_TYPE);

      expect(component.booking()).toBeUndefined();
      expect(component.telephoneNumber()).toBe('');
      expect(component.pin()).toBe('');
    });

    it('does not carry the Telephone - CVP values over to Video - CVP', () => {
      component.changeBookingType(CloudVideoPlatformBookingType.VIDEO);

      expect(component.booking()).toEqual({
        bookingType: CloudVideoPlatformBookingType.VIDEO,
        bookingTypeDetails: { joiningLink: '', pin: '' }
      });
      expect(component.telephoneNumber()).toBe('');
    });
  });
});
