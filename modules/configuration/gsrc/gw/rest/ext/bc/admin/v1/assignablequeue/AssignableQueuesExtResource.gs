package gw.rest.ext.bc.admin.v1.assignablequeue

uses gw.rest.core.bc.admin.v1.assignablequeue.AssignableQueuesCoreResource
uses gw.rest.ext.bc.admin.v1.group.GroupExtResource

@Export
class AssignableQueuesExtResource extends AssignableQueuesCoreResource<GroupExtResource> {

}