package edge.capabilities.billing.dto
uses edge.capabilities.billing.dto.AccountCreditCardDTO
uses edge.capabilities.billing.dto.AccountBankDetailsDTO
uses edge.jsonmapper.JsonProperty
uses edge.aspects.validation.annotations.Required

class PaymentInstrumentDTO {

  /**
   * The type of payment method used by this payment instrument
   */
  @JsonProperty
  @Required
  var _paymentMethod : typekey.PaymentMethod as PaymentMethod

  /**
   * Bank account details to be used by this payment instrument
   */
  @JsonProperty
  var _bankAccountData : AccountBankDetailsDTO as BankAccountData

  /**
   * Credit card details to be used by this payment instrument
   */
  @JsonProperty
  var _creditCardData : AccountCreditCardDTO as CreditCardData
}
