package edge.capabilities.billing.dto
uses java.util.Date
uses edge.jsonmapper.JsonProperty

/** 
 * Data transfer object for a single schedule term. Scehdule tercm is defined by periodicity and start date.
 * Some items (like payment groups) may have many schedule terms on them (especially Carbon BC).
 */
class ScheduleTermDTO {
  /** 
   * Term periodicity (period scope for this term).
   */
  @JsonProperty
  var _periodicity : typekey.Periodicity as Periodicity;
  
  /**
   * First (earliest) occurence date for the term.
   */
  @JsonProperty
  var _startDate : Date as StartDate;  
}
