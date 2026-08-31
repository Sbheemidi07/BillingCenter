package gw.webservice.policycenter.bc1000

uses gw.webservice.policycenter.bc1000.entity.types.complex.PlanInfo
uses entity.Plan

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement PlanInfoEnhancement : PlanInfo {
  function copyPlanInfo(plan : Plan) {
    this.Name = plan.Name
    this.PublicID = plan.PublicID
  }
}
