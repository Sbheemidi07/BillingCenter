package gw.webservice.policycenter.bc5080

uses gw.api.locale.DisplayKey
uses gw.webservice.bc.bc5080.PaymentInstrumentRecord
uses gw.webservice.bc.bc5080.PaymentInstruments

@Export
enhancement PCPaymentInstrumentsEnhancement : PaymentInstruments {
  
  public static function toPCRecord(instrument : PaymentInstrument) : PaymentInstrumentRecord {
    var record = PaymentInstruments.toRecord(instrument)
    if (instrument.PaymentMethod == TC_RESPONSIVE) {
      record.DisplayName = DisplayKey.get("PaymentInstrument.API.Responsive.PCDisplayName")      
    }
    return record
  }

}
