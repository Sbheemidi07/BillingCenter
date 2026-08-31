package gw.suites

uses gw.api.test.BCUnitTestClassBase
uses gw.api.test.SuiteBuilder
uses junit.framework.Test

@Export
class ManagedS3InboundConfigUnitSuite {
  public static final var NAME : String = "BCManagedS3InboundConfigUnitSuite"

  public static function suite() : Test {
    return new SuiteBuilder(BCUnitTestClassBase)
        .withSuiteName(NAME)
        .build()
  }
}