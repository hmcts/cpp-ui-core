import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MagistratesSchedulingSlotsComponent } from './magistrates-scheduling-slots.component';
import { DatePipe } from '@angular/common';
import { HearingType, RotaBusinessType } from '@cpp/reference-data';
import { CloudVideoPlatformBookingType, HearingSlotAllocation } from '../../types';
import { ValidationError } from '@cpp/pdk';

describe('MagistratesSchedulingSlotsComponent', () => {
  let component: MagistratesSchedulingSlotsComponent;
  let fixture: ComponentFixture<MagistratesSchedulingSlotsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MagistratesSchedulingSlotsComponent, DatePipe]
    }).compileComponents();

    fixture = TestBed.createComponent(MagistratesSchedulingSlotsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render', () => {
    expect(fixture).toMatchSnapshot();
  });

  it('should set rotaBusinessTypes correctly and generate a mapping', () => {
    const businessTypes: RotaBusinessType[] = [
      { typeCode: 'TRL', typeDescription: 'Trial' },
      { typeCode: 'TFL', typeDescription: 'Tfl' }
    ] as unknown as RotaBusinessType[];

    component.rotaBusinessTypes = businessTypes;
    expect(component.rotaBusinessTypesByCode).toEqual({
      TRL: businessTypes[0],
      TFL: businessTypes[1]
    });
  });

  it('should sort the hearing type options alphabetically', () => {
    component.hearingTypes = [
      { id: 'trial-id', hearingDescription: 'Trial' },
      { id: 'sentence-id', hearingDescription: 'Sentence' },
      { id: 'appeal-id', hearingDescription: 'Appeal' }
    ] as unknown as HearingType[];

    expect(component.hearingTypesOptions).toEqual([
      { value: 'appeal-id', label: 'Appeal' },
      { value: 'sentence-id', label: 'Sentence' },
      { value: 'trial-id', label: 'Trial' }
    ]);
  });

  describe('hearingTypeDisabled', () => {
    beforeEach(() => {
      component.totalResults = 1;
      component.formConfig = { formFields: ['hearingType'] };
      component.hearingTypes = [
        { id: '1', hearingDescription: 'Trial' }
      ] as unknown as HearingType[];
      component.hearingType = { id: '1', hearingDescription: 'Trial' } as HearingType;
    });

    it('should default to enabled', () => {
      fixture.detectChanges();

      const select = fixture.nativeElement.querySelector('pdk-select select');
      expect(component.hearingTypeDisabled).toBe(false);
      expect(select.disabled).toBe(false);
    });

    it('should disable the hearing type select when set', () => {
      component.hearingTypeDisabled = true;
      fixture.detectChanges();

      const select = fixture.nativeElement.querySelector('pdk-select select');
      expect(select.disabled).toBe(true);
    });

    it('should keep the preselected hearing type in the submit payload when disabled', () => {
      component.hearingTypeDisabled = true;
      component.allocations = [
        {
          hearingSlot: { courtScheduleId: '1', slotBased: true, sessionDate: '2025-04-09' },
          hearingSlotTime: '2025-04-09T09:00:00.000Z'
        }
      ] as unknown as HearingSlotAllocation[];
      jest.spyOn(component.hearingSlotAllocations, 'emit');

      component.handleSubmitAllocations();

      expect(component.hearingSlotAllocations.emit).toHaveBeenCalledWith(
        expect.objectContaining({
          hearingType: expect.objectContaining({ id: '1' })
        })
      );
    });
  });

  describe('booking type', () => {
    let emittedErrors: (ValidationError[] | null)[];

    const render = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };

    const bookingTypeFields = () => component.cloudVideoPlatformBookingType!;

    beforeEach(async () => {
      component.totalResults = 1;
      component.selectionMode = 'single';
      component.formConfig = { formFields: ['hearingType'] };
      component.hearingTypes = [
        { id: '1', hearingDescription: 'Trial' }
      ] as unknown as HearingType[];
      component.hearingType = { id: '1', hearingDescription: 'Trial' } as HearingType;
      component.allocations = [
        {
          hearingSlot: { courtScheduleId: '1', slotBased: true, sessionDate: '2025-04-09' },
          hearingSlotTime: '2025-04-09T09:00:00.000Z'
        }
      ] as unknown as HearingSlotAllocation[];
      emittedErrors = [];
      component.errors.subscribe((errors) => emittedErrors.push(errors));
      jest.spyOn(component.hearingSlotAllocations, 'emit');
    });

    it('is not shown when the form config does not include it', async () => {
      await render();

      expect(component.cloudVideoPlatformBookingType).toBeUndefined();
    });

    describe('when shown', () => {
      beforeEach(async () => {
        component.formConfig = { formFields: ['hearingType', 'bookingType'] };
        await render();
      });

      it('is shown next to the hearing type', () => {
        expect(fixture).toMatchSnapshot();
      });

      it('is shown without the hearing type when it is the only field', async () => {
        component.formConfig = { formFields: ['bookingType'] };
        await render();

        expect(component.cloudVideoPlatformBookingType).toBeDefined();
        expect(fixture.nativeElement.querySelector('[name="hearingTypeId"]')).toBeNull();
      });

      it('allocates the hearing without a booking when "No booking type" is kept', () => {
        component.handleSubmitAllocations();

        expect(component.hearingSlotAllocations.emit).toHaveBeenCalledWith(
          expect.not.objectContaining({ bookingType: expect.anything() })
        );
      });

      it('stops the allocation with an error for each Cloud Video Platform field not entered', async () => {
        bookingTypeFields().changeBookingType(CloudVideoPlatformBookingType.TELEPHONE);
        await render();

        component.handleSubmitAllocations();

        expect(component.hearingSlotAllocations.emit).not.toHaveBeenCalled();
        expect(emittedErrors[emittedErrors.length - 1]?.map(({ message }) => message)).toEqual([
          'Enter the telephone number',
          'Enter the access code (PIN)'
        ]);
      });

      it('allocates the hearing with the Telephone - CVP booking entered', async () => {
        bookingTypeFields().changeBookingType(CloudVideoPlatformBookingType.TELEPHONE);
        await render();
        bookingTypeFields().telephoneNumber.set('01632 960000');
        bookingTypeFields().pin.set('123456');
        await render();

        component.handleSubmitAllocations();

        expect(component.hearingSlotAllocations.emit).toHaveBeenCalledWith(
          expect.objectContaining({
            bookingType: CloudVideoPlatformBookingType.TELEPHONE,
            bookingTypeDetails: { telephoneNumber: '01632 960000', pin: '123456' }
          })
        );
      });

      it('allocates the hearing with the Video - CVP booking entered', async () => {
        bookingTypeFields().changeBookingType(CloudVideoPlatformBookingType.VIDEO);
        await render();
        bookingTypeFields().joiningLink.set('https://join.example.test/hearing');
        bookingTypeFields().pin.set('123456');
        await render();

        component.handleSubmitAllocations();

        expect(component.hearingSlotAllocations.emit).toHaveBeenCalledWith(
          expect.objectContaining({
            bookingType: CloudVideoPlatformBookingType.VIDEO,
            bookingTypeDetails: { joiningLink: 'https://join.example.test/hearing', pin: '123456' }
          })
        );
      });
    });
  });
});
