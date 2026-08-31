package edge.capabilities.billing.demo
uses edge.capabilities.billing.dto.PaymentInstrumentDTO
uses java.lang.String
uses java.lang.Integer
uses java.math.BigDecimal
uses edge.jsonmapper.JsonProperty

uses edge.aspects.validation.annotations.Required
uses edge.aspects.validation.annotations.Currency

class DirectBillPaymentDTO {
  @JsonProperty
  @Required
  var _invoiceIds : String[] as InvoiceIds;
  
  @JsonProperty
  @Required
  @Currency
  var _amountPaid : BigDecimal as AmountPaid  
  
  @JsonProperty
  @Required
  var _paymentInstrument : PaymentInstrumentDTO as PaymentInstrument;
}
