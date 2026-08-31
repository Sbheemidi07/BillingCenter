package libraries

uses pcf.Multicurrency_AccountPayments
uses pcf.Multicurrency_PaymentItemGroupPopup
uses pcf.TransactionDetailPopup
uses pcf.Multicurrency_UseOfFundsPopup
uses entity.Transaction

@Export
enhancement Multicurrency_FundsSourceTrackerEnhancement : FundsSourceTracker {

  function openTrackableDetailsForAllCurrencies() {
    var trackable = this.Trackable
    if (trackable typeis DirectBillMoneyRcvd) {
      Multicurrency_AccountPayments.push(trackable.Account, trackable.MostRecentMoney as DirectBillMoneyRcvd)
    } else if (trackable typeis Transaction) {
      TransactionDetailPopup.push(trackable)
    } else if (trackable typeis FundsUseTracker) {
      Multicurrency_UseOfFundsPopup.push(trackable)
    } else if (trackable typeis PaymentItemGroup) {
      Multicurrency_PaymentItemGroupPopup.push(trackable)
    }
  }
  
}
