package gw.api.databuilder.webservice.policycenter.bc1000

uses gw.webservice.policycenter.bc1000.entity.types.complex.IssuePolicyInfo

/**
 * Defining generic types so that they don't need to be explicitly declared when using the builder.
 */
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
class IssuePolicyInfoBuilder extends IssuePolicyInfoBuilderBase<IssuePolicyInfo, IssuePolicyInfoBuilder> {
}