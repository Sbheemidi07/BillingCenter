package gw.bc.extensions.plugins.archiving.aws.s3

uses com.guidewire.pl.extensions.plugins.archiving.aws.s3.AwsS3ArchiveSourcePlugin
uses gw.api.database.Query
uses gw.api.database.Relop
uses gw.archiving.DistArchiveReferenceFactory
uses gw.archiving.InvoiceArchiveReferenceFactory

// Instantiated reflectively
@SuppressWarnings("unused")
class BCPolicyPeriodAwsS3ArchiveSourcePlugin extends AwsS3ArchiveSourcePlugin {

  @Override
  override function updateInfoOnStore(info : RootInfo) {
    var policyPeriod = info as PolicyPeriod
    // Update PolicyPeriod Here

    /*
    Create archive references on dists and invoices that are being frozen.
    Comment out this line if you do not want either.
    */
    createArchiveReferences(policyPeriod)

    /*
    An example of storing additional information on the PolicyPeriodArchiveSummary
     */
    cacheOpenActivityCount(policyPeriod)
  }

  private function createArchiveReferences(policyPeriod : PolicyPeriod) {
    /*
    The below creates archive references on an invoice freezing now during the archiving
    of this policy period. Comment out this line if you do not want these.
    */
    new InvoiceArchiveReferenceFactory().createArchiveReferences(policyPeriod)

    /*
    The below creates archive references on a dist freezing now during the archiving
    of this policy period. Comment out this line if you do not want these.
    */
    new DistArchiveReferenceFactory().createArchiveReferences(policyPeriod)
  }

  private function cacheOpenActivityCount(policyPeriod : PolicyPeriod) {
    var activityQuery = Query.make(Activity.Type)
    activityQuery.compare(Activity#PolicyPeriod, Relop.Equals, policyPeriod)
    activityQuery.compare(Activity#Status, Relop.Equals, ActivityStatus.TC_OPEN)

    // explicit type declaration req'd b/c studio (IDE-2979)
    var policyPeriodArchiveSummary : PolicyPeriodArchiveSummary = policyPeriod.PolicyPeriodArchiveSummary
    policyPeriodArchiveSummary.OpenActivitiesCount = activityQuery.select().Count
  }

}
