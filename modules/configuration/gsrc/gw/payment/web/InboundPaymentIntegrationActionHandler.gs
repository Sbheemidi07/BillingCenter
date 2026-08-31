package gw.payment.web

uses gw.api.intentionallogging.IntentionalLogger
uses gw.api.json.JsonObject
uses gw.api.locale.DisplayKey
uses gw.api.system.BCLoggerCategory
uses gw.api.util.DisplayableException
uses gw.api.web.embedded.EmbeddedWidgetActionHandler

uses gw.api.system.BCLoggingMarker#INBOUND_PAYMENT

@Export
class InboundPaymentIntegrationActionHandler implements EmbeddedWidgetActionHandler {

  private static final var IL = IntentionalLogger.from(BCLoggerCategory.INTEGRATION)

  /**
   * Handle errors sent from the user interface and display them as a DisplayableExcpetion.  An example payload from Common Payments service / Midas would look like;
   * <pre>
   * {
   * ​  "type": "ERROR",
   * ​  "apiError": { // details of the failed API request (if any)
   *      "title": "unauthorized-data-access",
   * ​     "status": 403,
   *      "detail": "Not authorized to access requested data. Verify proper permissions have been granted for access."
   * ​  },
   *   "debug": {
   * ​    // details that may help the Midas (coffeepot) team debug what went wrong
   *   }
   * ​}
   * ​</pre>
   */
  override function action(error : JsonObject) {
    if (error == null) {
      throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.Error"))
    }
    var detail : String = null
    try {
      detail = error.getObject("apiError").getString("detail")
    } catch (e) {
      //can't parse the error, just throw a generic server error
      throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.Error"))
    }
    throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.SaveCreditCard.UserError", detail))
  }
}