package edge.capabilities.billing.dto

uses edge.jsonmapper.JsonProperty

/**
 * Information about billing type.
 */
class BillingTypeDTO {

  @JsonProperty
  var _invoiceDeliveryType : String as InvoiceDeliveryType

  @JsonProperty
  var _accountNumber : String as AccountNumber
}
