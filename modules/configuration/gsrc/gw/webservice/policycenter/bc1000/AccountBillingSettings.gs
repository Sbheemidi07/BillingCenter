package gw.webservice.policycenter.bc1000

uses gw.webservice.bc.bc1000.PaymentInstrumentRecord
uses gw.webservice.bc.bc1000.PaymentInstruments
uses gw.xml.ws.annotation.WsiExportable

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc1000/AccountBillingSettings" )
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class AccountBillingSettings {
  var _InvoiceDeliveryMethod : String as InvoiceDeliveryMethod
  var _PaymentInstrumentRecord : PaymentInstrumentRecord as PaymentInstrumentRecord
  
  construct()
  {
  }
  
  construct(account : Account) {
    this.InvoiceDeliveryMethod = account.InvoiceDeliveryType.Code
    this.PaymentInstrumentRecord = PaymentInstruments.toRecord(account.DefaultPaymentInstrument)
  }
  
}
