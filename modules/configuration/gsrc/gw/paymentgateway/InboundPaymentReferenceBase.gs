package gw.paymentgateway

uses gw.api.paymentgateway.InboundPaymentReference
uses gw.api.paymentgateway.InboundPaymentInstrument

uses java.math.BigDecimal

/**
 * Base implementation of {@link InboundPaymentReference}.
 */
@Export
class InboundPaymentReferenceBase implements InboundPaymentReference {

  var _referenceId : String as ReferenceId
  var _status : String as Status
  var _amount : BigDecimal as Amount
  var _currency : String as Currency
  var _inboundPaymentInstrument : InboundPaymentInstrument as PaymentInstrument
  var _type : String as Type
  var _date : Date as Date

  construct(referenceId : String, status : String, amount : BigDecimal, currency : String, date : Date, type : String) {
    _referenceId = referenceId
    _status = status
    _amount = amount
    _currency = currency
    _type = type
    _date = date
  }

  construct(referenceId : String, status : String, amount : BigDecimal, currency : String, type : String) {
    _referenceId = referenceId
    _status = status
    _amount = amount
    _currency = currency
    _type = type
  }

  construct() {
  }
}