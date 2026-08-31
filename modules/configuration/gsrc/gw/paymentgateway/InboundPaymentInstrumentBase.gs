package gw.paymentgateway

uses gw.api.paymentgateway.InboundPaymentBillingContact
uses gw.api.paymentgateway.InboundPaymentCreditCardDetails
uses gw.api.paymentgateway.InboundPaymentInstrument

/**
 * Base implementation of {@link InboundPaymentInstrument}.
 */
@Export
class InboundPaymentInstrumentBase implements InboundPaymentInstrument {

  var _id : String as Id
  var _type : String as Type
  var _card : InboundPaymentCreditCardDetails as CreditCardDetail
  var _inboundPaymentBillingContact : InboundPaymentBillingContact as BillingContact

  construct(id : String, type : String, card : InboundPaymentCreditCardDetails, customer : InboundPaymentBillingContact) {
    _id = id
    _type = type
    _card = card
    _inboundPaymentBillingContact = customer
  }

  construct() {
  }

}