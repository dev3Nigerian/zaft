# Contributing to Blind NFT Auction dApp

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/blind-nft-auction-fhevm.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## Development Workflow

### Code Style

- **Solidity**: Follow [Solidity Style Guide](https://docs.soliditylang.org/en/v0.8.23/style-guide.html)
- **TypeScript/React**: Use ESLint and Prettier (configured in the project)
- **Comments**: Write clear, concise comments explaining complex logic
- **Naming**: Use descriptive names for variables and functions

### Testing

- Write tests for all new features
- Ensure all existing tests pass: `npm test`
- Aim for high test coverage
- Test edge cases and error conditions

### Commit Messages

Use clear, descriptive commit messages:

```
feat: Add batch reveal functionality
fix: Resolve refund calculation error
docs: Update README with new deployment steps
refactor: Optimize gas usage in endAuction
```

### Pull Request Process

1. **Update Documentation**: Update README.md if needed
2. **Add Tests**: Include tests for new features
3. **Update Changelog**: Document your changes
4. **Describe Changes**: Clearly describe what and why
5. **Link Issues**: Reference related issues if applicable

## Areas for Contribution

### High Priority

- [ ] Full FHEVM integration with Fhenix network
- [ ] Real-time event listening for bid updates
- [ ] Subgraph implementation for efficient queries
- [ ] Gas optimization improvements
- [ ] Security audit recommendations

### Features

- [ ] Multi-token auction support
- [ ] Auction extensions (anti-sniping)
- [ ] Batch operations for reveals
- [ ] Mobile app version
- [ ] Analytics dashboard

### Improvements

- [ ] Better error messages
- [ ] Loading states and skeletons
- [ ] Transaction status tracking
- [ ] Notification system
- [ ] Internationalization (i18n)

### Documentation

- [ ] API documentation
- [ ] Architecture diagrams
- [ ] Video tutorials
- [ ] Code walkthroughs
- [ ] Best practices guide

## Code Review Guidelines

### For Contributors

- Be responsive to feedback
- Address all review comments
- Keep PRs focused and small
- Test your changes thoroughly

### For Reviewers

- Be constructive and respectful
- Explain reasoning for suggestions
- Approve when satisfied
- Request changes when needed

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions
- Check existing issues before creating new ones

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉

