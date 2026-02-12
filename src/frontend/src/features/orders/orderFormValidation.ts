export interface DeliveryDetailsForm {
  name: string;
  phone: string;
  address: string;
  note: string;
}

export function validateDeliveryDetails(details: DeliveryDetailsForm): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!details.name.trim()) {
    errors.name = 'Name is required';
  }

  if (!details.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (details.phone.trim().length < 10) {
    errors.phone = 'Please enter a valid phone number';
  }

  if (!details.address.trim()) {
    errors.address = 'Delivery address is required';
  } else if (details.address.trim().length < 10) {
    errors.address = 'Please enter a complete address';
  }

  return errors;
}

