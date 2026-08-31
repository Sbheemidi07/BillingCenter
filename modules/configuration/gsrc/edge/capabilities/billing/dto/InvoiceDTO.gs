package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty
uses java.util.Date
uses edge.capabilities.currency.dto.AmountDTO

/**
 * Transfer object for the invoice data.
 */
class InvoiceDTO {
  /**
   * Number of the invoice.
   */
  @JsonProperty
  var _number : String as Number

  /**
   * Date this DTO is due to.
   */
  @JsonProperty
  var _dueDate : Date as DueDate
  
  /**
   * Amount due on the invoice.
   */
  @JsonProperty
  var _amountDue : AmountDTO as AmountDue

  /**
   * The total amount on the invoice, including paid and unpaid
   */
  @JsonProperty
  var _amountTotal : AmountDTO as AmountTotal

  /**
   * The total amount paid on the invoice
   */
  @JsonProperty
  var _amountPaid : AmountDTO as AmountPaid
  
  /**
   * Invoice items for this invoice.
   */
  @JsonProperty
  var _invoiceItems : InvoiceItemDTO[] as InvoiceItems
  
  /**
   * Invoice status for the account.
   */
  @JsonProperty
  var _invoiceStatus : typekey.InvoiceStatus as InvoiceStatus
  
  /**
   * Date of the invoice event
   */
  @JsonProperty
  var _eventDate : Date as EventDate
  
  /**
   * Invoice identifier.
   */
   @JsonProperty
   var _id : String as ID
   
   
  /** 
   * Id of owninig payment group.
   */
   @JsonProperty
  var _paymentGroupId : String as PaymentGroupId  
}
