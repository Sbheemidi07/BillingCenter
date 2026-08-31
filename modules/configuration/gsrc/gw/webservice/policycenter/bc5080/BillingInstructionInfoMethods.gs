package gw.webservice.policycenter.bc5080

@Export
class BillingInstructionInfoMethods {
  static function assignOfferNumberToPolicyPeriodIfNotNull(policyPeriod : PolicyPeriod, offerNumber : String) {
    if (offerNumber != null) policyPeriod.OfferNumber = offerNumber
  }
}