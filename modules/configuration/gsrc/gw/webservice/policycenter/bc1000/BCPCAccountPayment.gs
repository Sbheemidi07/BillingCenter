package gw.webservice.policycenter.bc1000

uses gw.pl.currency.MonetaryAmount
uses gw.xml.ws.annotation.WsiExportable

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc1000/BCPCAccountPayment" )
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class BCPCAccountPayment {
  var _amount: MonetaryAmount as Amount
  var _date: Date as Date
  var _moneyReceivedID : String as MoneyReceivedID
}
