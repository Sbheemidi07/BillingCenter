package libraries

uses pcf.Multicurrency_AccountDetailDisbursements
uses pcf.Multicurrency_PaymentItemGroupPopup
uses pcf.Multicurrency_SourceOfFundsPopup
uses pcf.TransactionDetailPopup
uses entity.Transaction

@Export
enhancement Multicurrency_FundsUseTrackerEnhancement : FundsUseTracker {

  function openTrackableDetailsForAllCurrencies() {
    var trackable = this.Trackable
    if (trackable typeis AccountDisbursement) {
      Multicurrency_AccountDetailDisbursements.push(trackable.Account, trackable)
    } else if (trackable typeis Transaction) {
      TransactionDetailPopup.push(trackable)
    } else if (trackable typeis FundsSourceTracker) {
      Multicurrency_SourceOfFundsPopup.push(trackable)
    } else if (trackable typeis PaymentItemGroup) {
      Multicurrency_PaymentItemGroupPopup.push(trackable)
    }
  }
}
