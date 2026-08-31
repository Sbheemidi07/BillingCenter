package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty

/** 
 * Summary for the payment instrument. Displayed on different confirmation pages.
 * This file IS intended to be changed during integration project.
 */
class PaymentInstrumentSummaryDTO {
  
  /** Type of bank account. */
  @JsonProperty
  var _bankAccountType : typekey.BankAccountType as BankAccountType;
}
