package gw.webservice.policycenter.bc1000

uses gw.api.locale.DisplayKey
uses gw.webservice.bc.bc1000.PaymentInstrumentRecord
uses gw.webservice.bc.bc1000.PaymentInstruments

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement PCPaymentInstrumentsEnhancement : PaymentInstruments {
  
  public static function toPCRecord(instrument : PaymentInstrument) : PaymentInstrumentRecord {
    var record = PaymentInstruments.toRecord(instrument)
    if (instrument.PaymentMethod == TC_RESPONSIVE) {
      record.DisplayName = DisplayKey.get("PaymentInstrument.API.Responsive.PCDisplayName")      
    }
    return record
  }

}
