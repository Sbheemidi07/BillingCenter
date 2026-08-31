package gw.payment.web

uses gw.api.json.JsonObject
uses gw.plugin.Plugins
uses gw.plugin.paymentgateway.InboundPaymentGatewayPlugin
uses org.json.JSONObject

/**
 * Helper class for NewCreditCardPopup UI
 */
@Export
class NewCreditCardPopupHelper {

  var _paymentGateway = Plugins.get(InboundPaymentGatewayPlugin)

  function originOf(url : String) : String {
    var urlOrigin = url.replaceFirst("^(https?:\\/\\/[^\\/]*)(\\/.*)?", "$1")
    return urlOrigin
  }

  /**
   * Returns a Json, consisting of payment provider's publishable key to be passed-in for the Embedded iframe application
   */
  function getContextProvider() : JsonObject {
    return _paymentGateway.generateContextProvider()
  }


  property get PaymentGatewayPostURL() : String {
    return _paymentGateway.PaymentGatewayPostURL
  }

  function createBillingInfo(account : Account) : String {
    var contact = account.PrimaryPayer.Contact

    var billingInfo = new JSONObject()
    billingInfo.put("name", contact.DisplayName)
    billingInfo.put("email", contact.EmailAddress1)
    billingInfo.put("addressInfo", createAddress(contact.PrimaryAddress))

    return billingInfo.toString()
  }

  private function createAddress(address : Address) : String {
    var addressInfo = new JSONObject();
    addressInfo.put("addressLine1", address.AddressLine1)
    addressInfo.put("addressLine2", address.AddressLine2)
    addressInfo.put("city", address.City)
    addressInfo.put("state", address.State)
    addressInfo.put("postalCode", address.PostalCode)
    addressInfo.put("county", address.County)
    addressInfo.put("country", address.Country)

    return addressInfo.toString()
  }

}