package edge.capabilities.billing.dto

uses java.lang.String
uses edge.jsonmapper.JsonProperty
uses edge.aspects.validation.annotations.Required


class AccountBankDetailsDTO {

  @JsonProperty @Required
  var _bankABANumber : String as BankABANumber

  @JsonProperty @Required
  var _bankAccountNumber : String as BankAccountNumber

  @JsonProperty
  var _bankAccountType : typekey.BankAccountType as BankAccountType

  @JsonProperty @Required
  var _bankName : String as BankName
  
  construct(){} 
}
