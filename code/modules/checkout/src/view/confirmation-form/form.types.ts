import type { DeliveryMethodCode } from '@library/domain';

export interface ConfirmationFormData {
  receivingMethod: DeliveryMethodCode | '';
  pickupPoint: string;
  deliveryAddress: string;
  email: string;
  phone: string;
}
