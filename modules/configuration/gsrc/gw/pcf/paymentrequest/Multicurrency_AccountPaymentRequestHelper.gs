package gw.pcf.paymentrequest

uses gw.api.util.DateUtil
uses gw.payment.PaymentInstrumentFilters

/**
 * A helper class used in Multicurrency_AccountDetailNewPaymentRequestWizard.pcf
 */
@Export
class Multicurrency_AccountPaymentRequestHelper {
  /**
   * Initializes and returns a {@link PaymentRequest} for the given Account
   *
   * @param account Account to initialize a payment request for
   * @return PaymentRequest for the account
   */
  static function initNewPaymentRequest(account : Account) : PaymentRequest {
    var npr = new PaymentRequest(account.Currency)
    npr.Account = account
    npr.RequestDate = DateUtil.currentDate()
    npr.Status = TC_REQUESTED
    npr.DraftDate = account.BillingPlan.DraftInterval.addTo(npr.RequestDate)
    npr.DueDate = account.BillingPlan.DraftInterval.addTo(npr.DraftDate)
    if (PaymentInstrumentFilters.paymentRequestPaymentInstrumentFilter
        .contains(account.DefaultPaymentInstrument.PaymentMethod)) {
      npr.PaymentInstrument = account.DefaultPaymentInstrument
    }
    return npr
  }

  /**
   * Set the StatusDate of the given {@link PaymentRequest} to its changeDeadlineDate
   *
   * @param paymentRequest PaymentRequest to set the status date
   */
  static function finalDataSet(paymentRequest : PaymentRequest) {
    paymentRequest.StatusDate = paymentRequest.ChangeDeadlineDate
  }
}