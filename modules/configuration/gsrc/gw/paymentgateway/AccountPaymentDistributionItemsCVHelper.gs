package gw.paymentgateway

uses gw.api.intentionallogging.IntentionalLogger
uses gw.api.paymentgateway.InboundPaymentReference
uses gw.api.system.BCLoggerCategory

uses gw.api.system.BCLoggingMarker#INBOUND_PAYMENT

uses gw.api.util.DateUtil
uses gw.pl.currency.MonetaryAmount
uses gw.plugin.Plugins
uses gw.plugin.paymentgateway.InboundPaymentGatewayPlugin

@Export
class AccountPaymentDistributionItemsCVHelper {

  private static final var IL = IntentionalLogger.from(BCLoggerCategory.INTEGRATION)

  public static function getInboundPaymentReferences(account : Account) : List<InboundPaymentReference> {
    var today = DateUtil.currentDate()
    var inboundPaymentReferenceList : List<InboundPaymentReference>

    try {
      IL.logStart(INBOUND_PAYMENT, "Getting set of payment references on account ${account.AccountName} within 30 days.")
      inboundPaymentReferenceList = Plugins.get(InboundPaymentGatewayPlugin).getPaymentReferencesInDateRange(today.addDays(-30), today, getPaymentGatewayTokens(account))
    } finally {
      IL.logStop(INBOUND_PAYMENT)
    }

    return inboundPaymentReferenceList
  }

  public static function convertToMonetaryAmount(inboundPaymentReference : InboundPaymentReference) : MonetaryAmount {
    if (inboundPaymentReference?.Currency != null) {
      return new MonetaryAmount(inboundPaymentReference.Amount, typekey.Currency.get(inboundPaymentReference.Currency))
    } else {
      throw new IllegalArgumentException("Cannot convert current payment service amount.")
    }
  }

  private static function getPaymentGatewayTokens(account : Account) : List<String> {
    var paymentInstruments = account.PaymentInstruments
    return paymentInstruments.where(\paymentInstrument -> isPaymentGateway(paymentInstrument))
        .map(\paymentInstrument -> paymentInstrument.Token)
  }

  private static function isPaymentGateway(paymentInstrument : PaymentInstrument) : boolean {
    return paymentInstrument.Token != null and paymentInstrument.PaymentMethod == PaymentMethod.TC_CREDITCARD
  }
}