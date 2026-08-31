package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty
uses edge.capabilities.currency.dto.AmountDTO
uses java.util.Date

/**
 * Transfer item for the Invoice DTO.
 */
class InvoiceItemDTO {

  /**
   * Invoice Number if this item belongs to an invoice.
   */
  @JsonProperty
  var _invoiceNumber : String as InvoiceNumber

  /**
   * Description of the invoice item.
   */
  @JsonProperty
  var _description : String as Description
  
  /**
   * Total amount of this invoice item.
   */
  @JsonProperty
  var _amount : AmountDTO as Amount

  /**
   * Total amount paid for this invoice item.
   */
  @JsonProperty
  var _paidAmount : AmountDTO as PaidAmount
  
  /**
   * Unsettled gross amount after all payments, writeoffs and promises.
   */
  @JsonProperty
  var _unsettledGrossAmount : AmountDTO as UnsettledGrossAmount

  /**
   * Is this invoice item settled
   */
  @JsonProperty
  var _settled : Boolean as Settled

  /**
   * State of the invoice.
   */
  @JsonProperty
  var _invoiceState : String as InvoiceState

  /**
   * Policy id for items associated with a policy. Null for account-level
   * payments.
   */
  @JsonProperty
  var _policyId : String as PolicyId
  
  /**
   * Line of business related to this item.
   */
  @JsonProperty
  var _lineOfBusiness : LOBCode as LineOfBusiness
  
  
  /**
   * Type of this invoice item.
   */
  @JsonProperty
  var _invoiceItemType : InvoiceItemType as InvoiceItemType
  
  /**
   * Charge name for this item.
   */
  @JsonProperty
  var _chargeName : String as ChargeName
  
  /**
   * Date when this invoice item was created.
   */
  @JsonProperty 
  var _eventDate : Date as EventDate

  /**
   * Invoice due date.
   */
  @JsonProperty
  var _dueDate : Date as DueDate

  /**
   * Date of most recent payment item.
   */
  @JsonProperty
  var _lastPaymentDate : Date as LastPaymentDate
}
