/* global after */
const { strictEqual } = require('assert')
const { buildSchema, parse, validate } = require('graphql')
const values = require('graphql/execution/values.js')

describe('Variables with the graphql 17 result shape', function () {
  const visitorPath = require.resolve('../lib/query-validation-visitor')
  const original = values.getVariableValues
  const originalModule = require.cache[visitorPath]
  let QueryValidationVisitor

  before(function () {
    // graphql 17 returns { variableValues: { coerced, sources } } instead of { coerced }
    values.getVariableValues = (...args) => {
      const result = original(...args)
      return result.coerced ? { variableValues: { coerced: result.coerced, sources: {} } } : result
    }
    delete require.cache[visitorPath]
    QueryValidationVisitor = require('../lib/query-validation-visitor')
  })

  after(function () {
    values.getVariableValues = original
    require.cache[visitorPath] = originalModule
  })

  it('should validate a value passed as a variable', function () {
    const { constraintDirectiveTypeDefs } = require('..')
    const schema = buildSchema(`
      ${constraintDirectiveTypeDefs}
      type Query {
        search(text: String @constraint(maxLength: 5)): String
      }
    `)
    const document = parse('query ($text: String) { search(text: $text) }')

    const errors = validate(schema, document, [
      context => new QueryValidationVisitor(context, { variables: { text: 'too long' } })
    ])

    strictEqual(errors.length, 1)
  })
})
