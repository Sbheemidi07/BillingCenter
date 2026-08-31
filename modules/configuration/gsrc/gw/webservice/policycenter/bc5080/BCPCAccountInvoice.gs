package gw.webservice.policycenter.bc5080

uses gw.pl.currency.MonetaryAmount
uses gw.xml.ws.annotation.WsiExportable

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc5080/BCPCAccountInvoice" )
@Export
final class BCPCAccountInvoice {
  var _amount: MonetaryAmount as Amount
  var _invoiceID : String as InvoiceID
}
