package gw.plugin.payment.impl

uses com.google.common.collect.ImmutableList
uses gw.api.json.JsonObject
uses gw.api.paymentgateway.InboundPaymentBillingAddress
uses gw.api.paymentgateway.InboundPaymentBillingContact
uses gw.api.paymentgateway.InboundPaymentCreditCardDetails
uses gw.api.paymentgateway.InboundPaymentInstrument
uses gw.api.paymentgateway.InboundPaymentReference
uses gw.paymentgateway.InboundPaymentInstrumentBase
uses gw.plugin.paymentgateway.InboundPaymentGatewayPlugin

uses java.math.BigDecimal

/**
 * Standalone implementation of Inbound Payment Gateway plugin.
 */
@Export
class StandAloneInboundPaymentGatewayPlugin implements InboundPaymentGatewayPlugin {

  override property get VendorKey() : String {
    return null
  }

  override property get VendorSecretKey() : String {
    return null
  }

  override property get PaymentGatewayPostURL() : String {
    return "${gw.api.web.WebUtil.BasePath}/resources/pages/payments/PaymentsForm.html"
  }

  override function createTokenizedPaymentInstrument(cardData : JsonObject) : InboundPaymentInstrument {
    return parseMidasCreditCard(cardData);
  }


  override function saveCard(paymentInstrument : InboundPaymentInstrument) : InboundPaymentInstrument {
    return null
  }

  override function authorizeAndIssuePayment(paymentInstrument : InboundPaymentInstrument, amount : BigDecimal, currency : String, description : String) : InboundPaymentReference {
    return null
  }

  override function refundPayment(paymentInstrument : InboundPaymentInstrument, amount : BigDecimal, refundReferenceId : String) : InboundPaymentReference {
    return null
  }

  override function markPaymentInstrumentInactive(paymentInstrument : InboundPaymentInstrument) {

  }

  override function generateContextProvider() : JsonObject {
    return null
  }

  override function getPaymentReferencesInDateRange(startDate : Date, endDate : Date, tokenList : List<String>) : List<InboundPaymentReference> {
    return ImmutableList.of()
  }

  override function checkPaymentSuccessful(referenceId : String) : boolean {
    return false
  }

  /**
   * Parse JSON from a Midas SDK UI Integration for collecting a credit card from the out of the box reference iframe
   * html
   * Expected Input:
   * <pre>
   *  {
   "paymentMethod": {
   "id": "pm_1GsuGFBV9tEBUahYWG4x1q71",
   "billing_details": {
   "address": {
   "line1": "111 Address Lane Suite 1",
   "postal_code": "94404"
   },
   "name": "Ragnar Lothbrok"
   },
   "card": {
   "brand": "visa",
   "last4": "4242"
   }
   }
   }
   * </pre>
   * @param cardData
   * @return a TokenizedPaymentInstrument with credit card details and payment method token parsed.
   */
  private function parseMidasCreditCard(cardData : JsonObject) : InboundPaymentInstrument {

    //should be responsible for parsing.  i.e. Stripe knows what the payload should be, let them handle this.
    var tokenizedPaymentInstrument : InboundPaymentInstrument
    if (cardData != null && !cardData.isEmpty()) {
      var paymentMethodObject = getJsonObj(cardData, "paymentMethod")
      var billingDetails = getJsonObj(paymentMethodObject, "billing_details")
      var cardDetails = getJsonObj(paymentMethodObject, "card")
      var addressDetails = getJsonObj(billingDetails, "address")

      // creating TokenizedPaymentInstrument for a new credit card
      tokenizedPaymentInstrument = new InboundPaymentInstrumentBase() {
        :Id = getKeyValue(paymentMethodObject, "id"),
        :BillingContact = new InboundPaymentBillingContact() {
          :InboundPaymentBillingAddress = new InboundPaymentBillingAddress() {
            :AddressLine1 = getKeyValue(addressDetails, "line1"),
            :PostalCode = getKeyValue(addressDetails, "postal_code")
          }
        },
        :CreditCardDetail = new InboundPaymentCreditCardDetails() {
          :LastFourDigits = getKeyValue(cardDetails, "last4"),
          :CardHolderName = getKeyValue(billingDetails, "name"),
          :CardType = getKeyValue(cardDetails, "brand")
        }
      }
    } else {
      throw new IllegalStateException("Received empty or null Json String.")
    }
    return tokenizedPaymentInstrument
  }


  private function getJsonObj(payload : JsonObject, key : String) : JsonObject {
    if (payload != null && payload.containsKey(key) && payload.getObject(key) != null) {
      return payload.getObject(key)
    }
    return null
  }

  private function getKeyValue(payload : JsonObject, key : String) : String {
    if (payload != null && payload.containsKey(key) && payload.getString(key) != null) {
      return payload.getString(key)
    }
    return null
  }

}