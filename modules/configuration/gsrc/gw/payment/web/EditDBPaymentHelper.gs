package gw.payment.web

uses gw.api.locale.DisplayKey

/**
 * Helper class for EditDBPaymentScreen UI
 */
@Export
class EditDBPaymentHelper {

  static function createOptionalLabel(paymentInstrument : PaymentInstrument) : String {
    if (paymentInstrument.PaymentMethod == PaymentMethod.TC_CREDITCARD) {
      return DisplayKey.get("DisplayName.CreditCardLast4", paymentInstrument.PaymentMethod, paymentInstrument.Detail)
    }

    return paymentInstrument.DisplayName
  }

}