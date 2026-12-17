import styled from 'styled-components';
import { listEntrance } from '../ui/listMotion';

export const Panel = styled.div`
    .item,
    tbody tr {
        ${listEntrance}
    }
    .subtasks {
        margin-top: 8px;
    }
    .subtasks button {
        padding: 4px 8px;
        font-size: 12px;
    }
    .subcheck {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
    }
    .subcheck input {
        accent-color: #169653;
    }
    .bulk {
        padding: 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        margin-bottom: 10px;
    }
    .focus {
        text-align: center;
        padding: 20px;
    }
    .focus strong {
        font-size: 54px;
        font-variant-numeric: tabular-nums;
    }
    .focus .actions {
        justify-content: center;
        margin-top: 18px;
    }

    display: grid;
    gap: 18px;
    min-width: 0;
    .metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 14px;
    }
    .card,
    .section {
        background: ${({ theme }) => theme.colors.surface};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 12px;
        padding: 16px;
        min-width: 0;
    }
    .card {
        display: flex;
        align-items: center;
        gap: 14px;
    }
    .card svg {
        color: ${({ theme }) => theme.colors.primary};
    }
    .card strong {
        display: block;
        font-size: 26px;
    }
    .progress {
        height: 8px;
        background: ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        overflow: hidden;
    }
    .progress div {
        height: 100%;
        background: #169653;
    }
    .quick input {
        flex: 1;
        min-width: 120px;
    }
    .tabs button.active {
        background: ${({ theme }) => theme.colors.primary};
        color: white;
    }
    .columns {
        display: grid;
        grid-template-columns: repeat(3, minmax(200px, 1fr));
        gap: 12px;
        overflow: auto;
    }
    .column {
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 10px;
        padding: 12px;
        min-height: 150px;
    }
    .column .item {
        display: block;
    }
    .column .actions {
        margin-top: 8px;
    }
    .column .item {
        padding: 12px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 10px;
        margin-top: 8px;
        background: ${({ theme }) => theme.colors.surface};
    }
    .tag {
        font-size: 12px;
        font-weight: 600;
        padding: 4px 8px;
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.border};
    }
    .formgrid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }
    textarea {
        font: inherit;
        color: inherit;
        background: transparent;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        padding: 10px;
    }
    .formgrid input,
    .formgrid select {
        width: 100%;
        min-width: 0;
    }
    .editor {
        display: grid;
        gap: 14px;
    }
    .tablewrap {
        overflow: auto;
    }
    table {
        width: 100%;
        border-collapse: separate;
        text-align: left;
    }
    td,
    th {
        padding: 12px;
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }
    .empty {
        text-align: center;
        padding: 35px !important;
    }
    @media (max-width: 650px) {
        .formgrid {
            grid-template-columns: 1fr;
        }
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
    }
    h2 {
        font-size: 16px;
        margin: 0 0 14px;
    }
    .toolbar,
    .actions {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
    }
    .toolbar {
        justify-content: space-between;
    }
    button,
    input,
    select {
        font: inherit;
        color: inherit;
        background: ${({ theme }) => theme.colors.surface};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        padding: 10px;
    }
    button {
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 7px;
    }
    button.primary {
        background: ${({ theme }) => theme.colors.primary};
        color: white;
    }
    button:disabled {
        opacity: 0.5;
        cursor: default;
    }
    label {
        display: grid;
        gap: 6px;
        font-size: 13px;
    }
    .item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
        border-top: 1px solid ${({ theme }) => theme.colors.border};
        flex-wrap: wrap;
    }
    .detail {
        flex: 1;
        min-width: 150px;
        overflow-wrap: anywhere;
    }
    .detail small {
        display: block;
        margin-top: 5px;
    }
    .done {
        text-decoration: line-through;
    }
    .empty {
        padding: 18px 0;
    }
    .late {
        color: ${({ theme }) => theme.colors.primary};
        font-weight: 600;
    }

    .metrics {
        grid-template-columns: repeat(5, minmax(105px, 1fr)) minmax(180px, 1.4fr);
        gap: 8px;
    }
    .card,
    .progresscard {
        padding: 12px;
        min-height: 78px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 12px;
        background: ${({ theme }) => theme.colors.surface};
    }
    .card {
        gap: 9px;
    }
    .card strong {
        font-size: 23px;
    }
    .progresscard h2 {
        font-size: 13px;
        margin: 0;
    }
    .progresscard .progress {
        margin: 10px 0 5px;
    }
    .toolbar h2 {
        margin: 0;
    }
    .quick {
        margin-top: 14px;
    }
    .tabs {
        gap: 4px;
    }
    .tabs button {
        font-size: 12px;
        padding: 8px 10px;
    }
    .tabs button.active {
        border-color: transparent;
    }
    .columns {
        grid-template-columns: repeat(4, minmax(170px, 1fr));
        gap: 10px;
        overflow: visible;
        align-items: stretch;
    }
    .column {
        padding: 0 8px 12px;
        background: ${({ theme }) => theme.colors.surfaceMuted};
        min-height: 280px;
    }
    .column h2 {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0 -8px 12px;
        padding: 13px 9px;
        border-radius: 9px 9px 0 0;
        font-size: 13px;
        background: #64748b20;
    }
    .column[data-stage='Em andamento'] h2 {
        background: #d9770620;
        color: #b7791f;
    }
    .column[data-stage='Feito'] h2 {
        background: #16965320;
        color: #169653;
    }
    .column[data-stage='Atrasadas'] h2 {
        background: #dc262620;
        color: #dc2626;
    }
    .column .item {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 6px;
        padding: 10px;
        border-left: 3px solid #64748b;
        box-shadow: 0 2px 5px #0000000b;
        position: relative;
    }
    .column[data-stage='Em andamento'] .item {
        border-left-color: #d97706;
    }
    .column[data-stage='Feito'] .item {
        border-left-color: #169653;
    }
    .column[data-stage='Atrasadas'] .item {
        border-left-color: #dc2626;
    }
    .column .checks {
        grid-column: 1/-1;
    }
    .column .detail {
        min-width: 0;
    }
    .column .taskmenu {
        align-self: start;
    }
    .column .item .actions {
        margin: 0;
    }
    .checks {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    input[type='checkbox'] {
        accent-color: #c8102e;
        width: 16px;
        height: 16px;
        flex: none;
    }
    .tasktitle {
        border: 0;
        background: none;
        padding: 0;
        text-align: left;
        font-weight: 700;
        white-space: normal;
        overflow-wrap: anywhere;
    }
    .tasktitle:hover {
        text-decoration: underline;
    }
    .tags {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
        margin: 7px 0;
    }
    .tags span {
        font-size: 11px;
        font-weight: 600;
        border-radius: 12px;
        padding: 3px 8px;
    }
    .high {
        background: #dc262620;
        color: #dc2626;
    }
    .medium {
        background: #d9770620;
        color: #b7791f;
    }
    .low {
        background: #16965320;
        color: #169653;
    }
    .category {
        background: #8260d520;
        color: #9270df;
    }
    .detail small {
        display: flex;
        align-items: center;
        gap: 5px;
    }
    .taskmenu {
        position: relative;
    }
    .iconbutton {
        padding: 4px;
        border: 0;
        background: transparent;
    }
    .menupopup {
        position: absolute;
        right: 0;
        top: 100%;
        z-index: 20;
        display: grid;
        gap: 4px;
        min-width: 150px;
        padding: 6px;
        background: ${({ theme }) => theme.colors.surface};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 9px;
        box-shadow: 0 8px 24px #0003;
    }
    .menupopup button {
        border: 0;
        text-align: left;
    }
    td small {
        display: block;
        margin-top: 4px;
    }
    .tablewrap {
        overflow: visible;
    }
    td,
    th {
        font-size: 13px;
    }
    .editor {
        gap: 18px;
    }
    .editor label {
        font-weight: 600;
    }
    .editor input,
    .editor select,
    .editor textarea {
        font-weight: 400;
    }
    @media (max-width: 1250px) {
        .metrics {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .columns {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
    @media (max-width: 650px) {
        .metrics,
        .columns {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .tablewrap {
            overflow: auto;
        }
        .column .item {
            grid-template-columns: minmax(0, 1fr) auto;
        }
    }

    .quick {
        position: relative;
    }
    .quick kbd {
        position: absolute;
        right: 12px;
        pointer-events: none;
        font-size: 12px;
        color: ${({ theme }) => theme.colors.muted};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 5px;
        padding: 3px 7px;
    }
    .quick input {
        padding-right: 85px;
    }
    .advanced {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        width: 100%;
        padding: 10px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
    }
    .item {
        gap: 12px;
        padding: 10px 0;
    }
    .item:not(.column .item) .detail {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
    }
    .tasktitle {
        font-size: 14px;
    }
    .detail small {
        margin: 0;
    }
    .tags {
        margin: 0;
    }
    .column .tags {
        margin: 7px 0;
    }
    .column .detail small {
        margin-top: 6px;
    }
    .column .checks {
        grid-column: auto;
    }
    .column .item {
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: start;
    }
    .column .taskmenu {
        grid-column: 3;
    }
    .columnadd {
        width: 100%;
        justify-content: center;
        margin-top: 10px;
        background: transparent;
        border-style: dashed;
        color: ${({ theme }) => theme.colors.muted};
    }
    .column h2 {
        color: ${({ theme }) => theme.colors.text}!important;
    }
    summary {
        cursor: pointer;
        font-weight: 600;
        font-size: 16px;
    }
    details[open] summary {
        margin-bottom: 12px;
    }
    .tablewrap {
        overflow: auto;
    }
    @media (max-width: 650px) {
        .columns {
            grid-template-columns: 1fr;
        }
        .item:not(.column .item) .detail {
            display: block;
        }
        .item .tags {
            margin: 5px 0;
        }
    }

    .navtabs {
        display: flex;
        align-items: center;
        gap: 20px;
        flex-wrap: wrap;
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
        margin-top: 12px;
    }
    .navtabs > button,
    .navtabs > .toolmenu > button {
        border: 0;
        border-radius: 0;
        background: transparent;
        padding: 12px 2px;
        color: ${({ theme }) => theme.colors.muted};
        border-bottom: 2px solid transparent;
        font-size: 13px;
    }
    .navtabs button.active {
        color: ${({ theme }) => theme.colors.primary};
        border-bottom-color: ${({ theme }) => theme.colors.primary};
        font-weight: 600;
    }
    .tools {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 12px;
    }
    .searchbox {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        padding: 0 10px;
        flex: 1;
        min-width: 160px;
        max-width: 360px;
        color: ${({ theme }) => theme.colors.muted};
    }
    .searchbox input {
        border: 0;
        background: transparent;
        min-width: 0;
        width: 100%;
        padding: 9px 0;
        outline: none;
    }
    .searchbox:focus-within {
        outline: 2px solid ${({ theme }) => theme.colors.primary};
        outline-offset: 1px;
    }
    .quiet {
        border: 0;
        background: transparent;
        padding: 9px;
        color: ${({ theme }) => theme.colors.text};
        font-size: 13px;
    }
    .viewgroup {
        display: flex;
        gap: 3px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        padding: 3px;
        margin-left: auto;
    }
    .viewgroup button {
        border: 0;
        background: transparent;
        padding: 7px;
        color: ${({ theme }) => theme.colors.muted};
        border-radius: 5px;
    }
    .viewgroup button.active {
        background: #c8102e18;
        color: ${({ theme }) => theme.colors.primary};
    }
    .toolmenu {
        position: relative;
    }
    .toolmenu .menupopup {
        min-width: 170px;
    }
    .navtabs .toolmenu .menupopup {
        left: 0;
        right: auto;
    }
    .filterdot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: ${({ theme }) => theme.colors.primary};
    }
    .quiet:hover,
    .viewgroup button:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .tools button:focus-visible,
    .navtabs button:focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.primary};
        outline-offset: 2px;
    }
    @media (max-width: 650px) {
        .navtabs {
            gap: 12px;
        }
        .viewgroup {
            margin-left: 0;
        }
        .searchbox {
            max-width: none;
        }
    }

    .card,
    .progresscard,
    .section {
        box-shadow: 0 2px 5px #00000008;
    }
    .card {
        gap: 12px;
    }
    .metricicon {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        border-radius: 11px;
        flex: none;
    }
    .toolbar h2 {
        font-size: 19px;
    }
    .progresscard .toolbar h2 {
        font-size: 13px;
    }
    .quick .quickplus {
        position: absolute;
        left: 12px;
        color: ${({ theme }) => theme.colors.primary};
        pointer-events: none;
    }
    .quick input {
        padding-left: 40px;
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .editor .quick input {
        padding-left: 10px;
    }
    .navtabs .count {
        font-size: 11px;
        margin-left: 3px;
        opacity: 0.8;
    }
    .searchbox {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .tools .quiet:hover {
        border-radius: 8px;
    }
    .tablewrap table {
        border-collapse: separate;
        border-spacing: 0;
    }
    .tablewrap th {
        background: ${({ theme }) => theme.colors.surfaceMuted};
        font-size: 12px;
        font-weight: 600;
        color: ${({ theme }) => theme.colors.muted};
        white-space: nowrap;
    }
    .tablewrap th:first-child {
        border-radius: 8px 0 0 0;
        width: 72px;
    }
    .tablewrap th:last-child {
        border-radius: 0 8px 0 0;
    }
    .tablewrap td {
        padding: 13px 12px;
    }
    .tablewrap tbody tr:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .visualpill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 9px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
    }
    .visualpill::before {
        content: '';
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
    }
    .blue {
        background: #2563eb20;
        color: #3979df;
    }
    .green {
        background: #16965320;
        color: #169653;
    }
    .amber {
        background: #d9770620;
        color: #b7791f;
    }
    .red {
        background: #dc262620;
        color: #dc2626;
    }
    .person,
    .datecell {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        white-space: nowrap;
    }
    .avatar {
        display: grid;
        place-items: center;
        width: 29px;
        height: 29px;
        border-radius: 50%;
        font-size: 11px;
        font-weight: 700;
        background: #c8102e20;
        color: ${({ theme }) => theme.colors.primary};
    }
    .avatar.none {
        background: ${({ theme }) => theme.colors.surfaceMuted};
        color: ${({ theme }) => theme.colors.muted};
    }
    .datecell svg {
        color: ${({ theme }) => theme.colors.muted};
    }
    .datecell.late svg {
        color: inherit;
    }
    .datecell.today {
        font-weight: 600;
        color: #b7791f;
    }
    .item:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .column .item:hover {
        border-color: ${({ theme }) => theme.colors.muted};
    }
    .column[data-stage='A fazer'] h2 {
        background: #2563eb15;
    }
    .column[data-stage='A fazer'] .item {
        border-left-color: #2563eb;
    }
    .returns summary {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 10px 12px;
        background: #c8102e0c;
        border-radius: 8px;
        list-style: none;
    }
    .returns summary::-webkit-details-marker {
        display: none;
    }
    .returns summary svg:first-child {
        color: ${({ theme }) => theme.colors.primary};
    }
    .returns summary svg:last-child {
        margin-left: auto;
    }
    .returns[open] summary svg:last-child {
        transform: rotate(180deg);
    }
    @media (prefers-reduced-motion: no-preference) {
        .tablewrap tr,
        .item,
        .viewgroup button {
            transition:
                background 0.15s,
                border-color 0.15s;
        }
    }
`;
