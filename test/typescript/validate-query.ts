import { buildSchema, parse } from 'graphql'
import {
  constraintDirectiveTypeDefs,
  createEnvelopQueryValidationPlugin,
  validateQuery
} from 'graphql-constraint-directive'
import type { ConstraintDirectiveError } from 'graphql-constraint-directive'

const schema = buildSchema(`
  ${constraintDirectiveTypeDefs}
  type Query {
    books(title: String @constraint(endsWith: "foo", format: "my-custom-format")): String
  }
`)
const query = parse('query Books($title: String) { books(title: $title) }')

const formats = {
  'my-custom-format': (value: string, args?: { endsWith?: string }) => {
    if (value === args?.endsWith) throw new Error('Must have a prefix')
    return true
  }
}

const errors: ConstraintDirectiveError[] = validateQuery(schema, query, { title: 'bar' })
validateQuery(schema, query, { title: 'bar' }, 'Books', { formats })

createEnvelopQueryValidationPlugin({ formats })
createEnvelopQueryValidationPlugin({
  formats: {
    'my-custom-format': (value, args) => {
      if (value === args?.endsWith) throw new Error('Must have a prefix')
      return true
    }
  }
})

export { errors }
