package gw.webservice.bc.bc1000

uses gw.pl.currency.MonetaryAmount
uses gw.xml.ws.annotation.WsiExportable

@WsiExportable ("http://guidewire.com/bc/ws/gw/webservice/bc/bc1000/DistributionItemRecord")
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class DistributionItemRecord {

  //PublicID of the InvoiceItem to distribute to
  private var _invoiceItemID : String as InvoiceItemID
  
  private var _grossAmount : MonetaryAmount as GrossAmount
  private var _commissionAmount : MonetaryAmount as CommissionAmount

  //Optional: Default value is Auto-Exception
  private var _disposition : DistItemDisposition as Disposition

}
