package gw.webservice.policycenter.bc1000

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
class BillingInstructionInfoMethods {
  static function assignOfferNumberToPolicyPeriodIfNotNull(policyPeriod : PolicyPeriod, offerNumber : String) {
    if (offerNumber != null) policyPeriod.OfferNumber = offerNumber
  }
}