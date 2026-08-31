package edge.capabilities.billing.dto
uses typekey.CreditCardIssuer
uses java.lang.String
uses java.util.Date
uses edge.aspects.validation.annotations.Required
uses edge.aspects.validation.annotations.FutureDate
uses edge.aspects.validation.annotations.CreditCardNumber
uses edge.jsonmapper.JsonProperty


class AccountCreditCardDTO {
  
  @JsonProperty @Required @FutureDate
  var _creditCardExpDate : Date as CreditCardExpDate

  @JsonProperty @Required
  var _creditCardIssuer : typekey.CreditCardIssuer as CreditCardIssuer

  @JsonProperty @Required @CreditCardNumber
  var _creditCardNumber : String as CreditCardNumber
  
  construct(){}
}
