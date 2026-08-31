package gw.api.databuilder.webservice.policycenter.bc5080

uses gw.api.databuilder.webservice.policycenter.bc5080.RenewalInfoBuilderBase
uses gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo

/**
 * Defining generic types so that they don't need to be explicitly declared when using the builder.
 */
@Export
class RenewalInfoBuilder extends gw.api.databuilder.webservice.policycenter.bc5080.RenewalInfoBuilderBase<RenewalInfo, RenewalInfoBuilderBase> {
}