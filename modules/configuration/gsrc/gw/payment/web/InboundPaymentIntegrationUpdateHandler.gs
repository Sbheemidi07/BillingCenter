package gw.payment.web

uses gw.api.intentionallogging.IntentionalLogger
uses gw.api.json.JsonObject
uses gw.api.paymentgateway.InboundPaymentBillingContact
uses gw.api.paymentgateway.InboundPaymentException
uses gw.api.system.BCLoggerCategory

uses gw.api.system.BCLoggingMarker#INBOUND_PAYMENT

uses gw.api.locale.DisplayKey
uses gw.api.util.DisplayableException
uses gw.api.web.embedded.EmbeddedWidgetUpdateHandler
uses gw.paymentgateway.InboundPaymentInstrumentBase
uses gw.plugin.Plugins
uses gw.plugin.paymentgateway.InboundPaymentGatewayPlugin

/**
 * Handler class used for updating the user-view/PCF with response data
 * from embedded widget's client side remote API call to external server.
 */
@Export
class InboundPaymentIntegrationUpdateHandler implements EmbeddedWidgetUpdateHandler {

  private var _account : Account
  private var _paymentInstrument : PaymentInstrument
  private static final var IL = IntentionalLogger.from(BCLoggerCategory.INTEGRATION)

  construct(account : Account, paymentInstrument : PaymentInstrument) {
    _account = account
    _paymentInstrument = paymentInstrument
  }

  /**
   * This method is responsible for updating data from embedded widget to pcf.
   * It updates the PaymentInstrument's ID based on the payment method response from payment vendor.
   */
  override function update(cardData : JsonObject) : JsonObject {
    var paymentGateway = Plugins.get(InboundPaymentGatewayPlugin)

    var tokenizedPaymentInstrument : InboundPaymentInstrumentBase
    try {
      tokenizedPaymentInstrument = paymentGateway.createTokenizedPaymentInstrument(cardData) as InboundPaymentInstrumentBase
    } catch (e){
      IL.logError(INBOUND_PAYMENT, "plugin.createTokenizedPaymentInstrument - unable to parse json from credit card ui integration", e)
      throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.Error"))
    }

    _paymentInstrument.setDetail(tokenizedPaymentInstrument.CreditCardDetail.LastFourDigits)
    _paymentInstrument.setAccount(_account)

    var billingContact = new InboundPaymentBillingContact() {
      :ReferenceId = null,
      :Type = _account.PrimaryPayer.Contact.Subtype.Code,
      :Email = _account.PrimaryPayer.Contact.EmailAddress1
    }

    if (_account.PrimaryPayer.Contact typeis Person) {
      billingContact.FirstName = _account.PrimaryPayer.Contact.Person.FirstName
      billingContact.LastName = _account.PrimaryPayer.Contact.Person.LastName
    } else {
      billingContact.CompanyName = _account.PrimaryPayer.Contact.Company.Name
    }
    tokenizedPaymentInstrument.BillingContact = billingContact
    tokenizedPaymentInstrument.CreditCardDetail.CardHolderName = _account.PrimaryPayer.DisplayName

    try {
      IL.logStart(INBOUND_PAYMENT, "plugin.saveCard")
      tokenizedPaymentInstrument = paymentGateway.saveCard(tokenizedPaymentInstrument) as InboundPaymentInstrumentBase
    } catch ( e : InboundPaymentException) {
      //User displayable errors are presented with:
      //There was an error with the payment gateway and your credit card information was not collected successfully: {0}
      //
      //e.g.  There was an error with the payment gateway and your credit card information was not collected
      //         successfully: The credit card provided is expired and cannot be used.
      IL.logDebugEvent(INBOUND_PAYMENT, e.Message)
      if (e.UserDisplayableErrorMessage != null && !e.UserDisplayableErrorMessage.isBlank()){
        throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.SaveCreditCard.UserError", e.UserDisplayableErrorMessage))
      } else {
        throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.Error"))
      }
    } catch (e) {
      //Other cases we log an error
      IL.logError(INBOUND_PAYMENT, DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.Error"), e)
      throw new DisplayableException(DisplayKey.get("Web.PaymentInstrument.PaymentIntegration.Error"))
    } finally {
      IL.logStop(INBOUND_PAYMENT)
    }
    // For PaymentVendors (eg., Authorize.net, Braintree) that use nonce (one-time-use 15 mins valid token), set transactionID
    // after a card is authorized and captured. This transactionID is used for subsequent API calls. For payment
    // vendors with no-nonce token(eg., Stripe), this will be the same value that was initially returned on Iframe.
    _paymentInstrument.setToken(tokenizedPaymentInstrument.Id)

    return cardData
  }
}