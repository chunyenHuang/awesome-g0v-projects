import {localLink} from '../localeRoutes.mjs';
import React from 'react';
import PropTypes from 'prop-types';
import Link from '@material-ui/core/Link';
import { Link as RouteLink } from 'react-router-dom';

function TextLink({ url, title = 'link', variant = 'body2', ...args }) {
  if (!title) return null;
  if (!url || !/^(https?:\/\/|\/(?!\/))/i.test(url)) return <span>{title}</span>;
  if (url.startsWith('/projects/')) return <Link href={localLink(url)}>{title}</Link>;
  if (url.startsWith('/')) {
    return (
      <Link
        variant={variant}
        color="primary"
        { ...args }
        to={url}
        style={{ fontSize: 12 }}
        component={RouteLink}
      >
        {title}
      </Link>);
  }
  return (
    <Link
      variant={variant}
      color="primary"
      { ...args }
      target="_blank"
      href={localLink(url)}
      style={{ fontSize: 12 }}
    >
      {title}
    </Link>);
}

TextLink.propTypes = {
  url: PropTypes.string.isRequired,
  title: PropTypes.string,
  variant: PropTypes.string,
};

export default TextLink;
