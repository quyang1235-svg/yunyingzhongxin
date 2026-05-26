// ===== 模拟数据（只展示已解禁记录）=====
        var mockData = [
            { ip: '94.156.205.17', protocol: 'IPv4', banTime: '2026-05-22 14:35:05', unbanTime: '2026-05-22 16:12:30', firewall: 'H3C', area: '六里桥', reason: '云服务商监测封禁', operator: '吴亮', unbanMethod: '单个解禁', result: 'success', remark: '' },
            { ip: '185.220.101.34', protocol: 'IPv4', banTime: '2026-05-22 13:21:18', unbanTime: '2026-05-22 15:08:44', firewall: 'H3C', area: '通州', reason: '云服务商监测封禁', operator: '张伟', unbanMethod: '单个解禁', result: 'success', remark: '' },
            { ip: '103.224.182.250', protocol: 'IPv4', banTime: '2026-05-22 12:08:33', unbanTime: '2026-05-22 14:22:11', firewall: 'H3C', area: '六里桥', reason: '监管预警封禁', operator: '吴亮', unbanMethod: '批量解禁', result: 'success', remark: '已确认安全' },
            { ip: '45.33.32.156', protocol: 'IPv4', banTime: '2026-05-22 11:45:09', unbanTime: '2026-05-22 13:30:55', firewall: 'H3C', area: '通州', reason: '云服务商监测封禁', operator: '张伟', unbanMethod: '批量解禁', result: 'success', remark: '' },
            { ip: '198.51.100.23', protocol: 'IPv4', banTime: '2026-05-22 10:30:22', unbanTime: '2026-05-22 11:45:18', firewall: 'H3C', area: '六里桥', reason: '监管预警封禁', operator: '吴亮', unbanMethod: '单个解禁', result: 'failed', remark: '防火墙策略冲突' },
            { ip: '203.0.113.50', protocol: 'IPv4', banTime: '2026-05-22 09:15:47', unbanTime: '2026-05-22 10:20:33', firewall: 'H3C', area: '通州', reason: '云服务商监测封禁', operator: '张伟', unbanMethod: '批量解禁', result: 'success', remark: '' },
            { ip: '172.16.254.1', protocol: 'IPv4', banTime: '2026-05-21 17:42:31', unbanTime: '2026-05-21 19:05:22', firewall: 'H3C', area: '六里桥', reason: '监管预警封禁', operator: '吴亮', unbanMethod: '单个解禁', result: 'success', remark: '审批单号：SP-20260521-001' },
            { ip: '10.0.0.12', protocol: 'IPv4', banTime: '2026-05-21 16:20:55', unbanTime: '2026-05-21 17:48:09', firewall: 'H3C', area: '通州', reason: '云服务商监测封禁', operator: '张伟', unbanMethod: '批量解禁', result: 'failed', remark: '' },
            { ip: '192.168.1.100', protocol: 'IPv4', banTime: '2026-05-21 15:05:18', unbanTime: '2026-05-21 16:33:47', firewall: 'H3C', area: '六里桥', reason: '监管预警封禁', operator: '吴亮', unbanMethod: '单个解禁', result: 'success', remark: '已联系业务方确认' },
            { ip: '91.189.88.14', protocol: 'IPv4', banTime: '2026-05-21 14:33:07', unbanTime: '2026-05-21 15:50:28', firewall: 'H3C', area: '通州', reason: '云服务商监测封禁', operator: '张伟', unbanMethod: '批量解禁', result: 'success', remark: '' },
        ];

        // ===== 渲染表格 =====
        function renderTable(data) {
            var tbody = document.getElementById('tableBody');
            var html = '';
            data.forEach(function(item, index) {
                var resultText = item.result === 'success' ? '解禁成功' : '解禁失败';
                var resultClass = item.result === 'success' ? 'unbanned' : 'failed';

                html += '<tr>';
                html += '<td>' + item.ip + '</td>';
                html += '<td>' + item.protocol + '</td>';
                html += '<td>' + item.unbanTime + '</td>';
                html += '<td>' + item.firewall + '</td>';
                html += '<td>' + item.area + '</td>';
                html += '<td>' + item.reason + '</td>';
                html += '<td>' + item.operator + '</td>';
                html += '<td><span class="status-tag ' + resultClass + '">' + resultText + '</span></td>';
                html += '<td>';
                if (item.result === 'failed') {
                    html += '<a class="action-link" onclick="retryUnban(\'' + item.ip + '\')">重试</a>';
                } else {
                    html += '-';
                }
                html += '</td>';
                html += '<td>' + (item.remark || '') + '</td>';
                html += '</tr>';
            });
            tbody.innerHTML = html;
            document.getElementById('totalCount').textContent = data.length;
        }

        // ===== 搜索过滤 =====
        function filterTable() {
            var keyword = document.getElementById('searchInput').value.trim();
            var filtered = mockData.filter(function(item) {
                if (!keyword) return true;
                return item.ip.indexOf(keyword) > -1;
            });
            renderTable(filtered);
        }

        // ===== 重试解禁 =====
        function retryUnban(ip) {
            pendingUnbanIps = [ip];
            pendingUnbanInfo = { area: '-', reason: '重试解禁', remark: '' };
            showConfirmModal([ip]);
        }

        // ===== 解禁相关变量 =====
        var userRole = 'admin';
        var pendingUnbanIps = [];
        var pendingUnbanInfo = {};

        // ===== 新建解禁弹窗（单个） =====
        function openUnbanModal() {
            document.getElementById('unbanIpInput').value = '';
            document.getElementById('unbanArea').value = '';
            document.getElementById('unbanReason').value = '';
            document.getElementById('unbanRemark').value = '';
            document.getElementById('unbanIpError').style.display = 'none';
            document.getElementById('unbanModal').classList.add('show');
        }

        function closeUnbanModal() {
            document.getElementById('unbanModal').classList.remove('show');
        }

        function validateSingleIp(errorElId) {
            var ip = document.getElementById('unbanIpInput').value.trim();
            var errorEl = document.getElementById(errorElId);
            if (!ip) {
                errorEl.textContent = '请输入IP地址';
                errorEl.style.display = 'block';
                return false;
            }
            var pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
            if (!pattern.test(ip)) {
                errorEl.textContent = 'IP格式不正确';
                errorEl.style.display = 'block';
                return false;
            }
            errorEl.style.display = 'none';
            return true;
        }

        function validateForm(areaId, reasonId) {
            var area = document.getElementById(areaId).value;
            var reason = document.getElementById(reasonId).value;
            if (!area) {
                alert('请选择解禁区域');
                return false;
            }
            if (!reason) {
                alert('请选择解禁原因');
                return false;
            }
            return true;
        }

        function validateIps(ips, errorElId) {
            var errorEl = document.getElementById(errorElId);
            if (ips.length === 0) {
                errorEl.textContent = '请输入至少一个IP地址';
                errorEl.style.display = 'block';
                return false;
            }
            var pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
            var invalid = ips.filter(function(ip) { return !pattern.test(ip); });
            if (invalid.length > 0) {
                errorEl.textContent = '以下IP格式不正确：' + invalid.join('、');
                errorEl.style.display = 'block';
                return false;
            }
            errorEl.style.display = 'none';
            return true;
        }

        function submitUnban() {
            if (!validateSingleIp('unbanIpError')) return;
            if (!validateForm('unbanArea', 'unbanReason')) return;
            pendingUnbanIps = [document.getElementById('unbanIpInput').value.trim()];
            pendingUnbanInfo = {
                area: document.getElementById('unbanArea').value,
                reason: document.getElementById('unbanReason').value,
                remark: document.getElementById('unbanRemark').value
            };
            closeUnbanModal();
            showConfirmModal([document.getElementById('unbanIpInput').value.trim()]);
        }

        // ===== 批量解禁弹窗 =====
        function openBatchModal() {
            if (userRole !== 'admin') {
                alert('您的角色无权进行批量解禁操作，请联系管理员');
                return;
            }
            document.getElementById('batchIpInput').value = '';
            document.getElementById('batchArea').value = '';
            document.getElementById('batchReason').value = '';
            document.getElementById('batchRemark').value = '';
            document.getElementById('batchIpError').style.display = 'none';
            document.getElementById('batchUnbanModal').classList.add('show');
        }

        function closeBatchModal() {
            document.getElementById('batchUnbanModal').classList.remove('show');
        }

        function switchBatchInput(type) {
            document.getElementById('batchPasteWrap').style.display = type === 'paste' ? 'block' : 'none';
            document.getElementById('batchFileWrap').style.display = type === 'file' ? 'block' : 'none';
            var radios = document.querySelectorAll('input[name="batchInputType"]');
            radios.forEach(function(r) { r.checked = r.value === type; });
        }

        function onBatchFileSelected(input) {
            if (input.files.length > 0) {
                var nameEl = document.getElementById('batchFileName');
                nameEl.textContent = input.files[0].name;
                nameEl.style.display = 'block';
            }
        }

        function submitBatchUnban() {
            var ips = parseIps(document.getElementById('batchIpInput').value);
            if (!validateIps(ips, 'batchIpError')) return;
            if (ips.length < 2) {
                var errorEl = document.getElementById('batchIpError');
                errorEl.textContent = '批量解禁请至少输入2个IP地址';
                errorEl.style.display = 'block';
                return;
            }
            if (!validateForm('batchArea', 'batchReason')) return;
            pendingUnbanIps = ips;
            pendingUnbanInfo = {
                area: document.getElementById('batchArea').value,
                reason: document.getElementById('batchReason').value,
                remark: document.getElementById('batchRemark').value
            };
            closeBatchModal();
            showConfirmModal(ips, true);
        }

        // ===== 确认弹窗 =====
        function showConfirmModal(ips, isBatch) {
            var body = document.getElementById('confirmBody');
            var typeText = isBatch ? '批量' : '';
            var html = '<p style="line-height:1.8">您确定要对以下 <strong>' + ips.length + '</strong> 个IP执行' + typeText + '解禁操作吗？</p>';
            html += '<div style="margin:12px 0;padding:10px 12px;background:#fafafa;border-radius:4px;font-size:12px;color:#666;line-height:2">';
            html += '<div>解禁区域：' + (pendingUnbanInfo.area || '-') + '</div>';
            html += '<div>解禁原因：' + (pendingUnbanInfo.reason || '-') + '</div>';
            if (pendingUnbanInfo.remark) html += '<div>备注：' + pendingUnbanInfo.remark + '</div>';
            html += '</div>';
            html += '<div style="margin-bottom:8px;font-size:12px;color:#999">待解禁IP列表：</div>';
            html += '<div class="confirm-ips">';
            ips.forEach(function(ip) {
                html += '<span>' + ip + '</span>';
            });
            html += '</div>';
            body.innerHTML = html;
            document.getElementById('confirmModal').classList.add('show');
        }

        function closeConfirmModal() {
            document.getElementById('confirmModal').classList.remove('show');
        }

        // ===== 执行解禁 =====
        function doUnban() {
            closeConfirmModal();
            var ips = pendingUnbanIps.slice();

            setTimeout(function() {
                var now = new Date().toISOString().replace('T', ' ').substring(0, 19);
                var results = ips.map(function(ip) {
                    var success = Math.random() > 0.2;
                    var newRecord = {
                        ip: ip,
                        protocol: 'IPv4',
                        banTime: '2026-05-22 ' + (10 + Math.floor(Math.random() * 5)) + ':' + String(Math.floor(Math.random() * 60)).padStart(2, '0') + ':00',
                        unbanTime: now,
                        firewall: 'H3C',
                        area: pendingUnbanInfo.area || (Math.random() > 0.5 ? '六里桥' : '通州'),
                        reason: pendingUnbanInfo.reason || '其他',
                        operator: '吴亮',
                        result: success ? 'success' : 'failed',
                        remark: pendingUnbanInfo.remark || ''
                    };
                    mockData.unshift(newRecord);
                    return { ip: ip, success: success };
                });
                renderTable(mockData);
                showResultModal(results);
            }, 1500);
        }

        // ===== 结果弹窗 =====
        function showResultModal(results) {
            var successCount = results.filter(function(r) { return r.success; }).length;
            var failCount = results.length - successCount;
            var title = document.getElementById('resultTitle');
            var body = document.getElementById('resultBody');

            if (failCount === 0) {
                title.textContent = '解禁成功';
            } else {
                title.textContent = '部分解禁失败';
            }

            var html = '<p>共解禁 <strong>' + results.length + '</strong> 个IP，成功 <strong style="color:#52c41a">' + successCount + '</strong> 个' + (failCount > 0 ? '，失败 <strong style="color:#f5222d">' + failCount + '</strong> 个' : '') + '</p>';
            html += '<div style="margin:10px 0;padding:8px 12px;background:#fafafa;border-radius:4px;font-size:12px;color:#666;line-height:1.8">';
            html += '<div>解禁区域：' + (pendingUnbanInfo.area || '-') + '</div>';
            html += '<div>解禁原因：' + (pendingUnbanInfo.reason || '-') + '</div>';
            if (pendingUnbanInfo.remark) html += '<div>备注：' + pendingUnbanInfo.remark + '</div>';
            html += '</div>';
            html += '<div class="result-list">';
            results.forEach(function(r) {
                html += '<div class="result-item"><span class="ip">' + r.ip + '</span><span class="' + (r.success ? 'result-success' : 'result-fail') + '">' + (r.success ? '解禁成功' : '解禁失败') + '</span></div>';
            });
            html += '</div>';
            body.innerHTML = html;
            document.getElementById('resultModal').classList.add('show');
        }

        function closeResultModal() {
            document.getElementById('resultModal').classList.remove('show');
        }

        // ===== 导出 =====
        function exportAll() {
            alert('导出全部数据');
        }

        // ===== 分页 =====
        function changePageSize() {
            // 模拟分页切换
        }

        // ===== 侧边栏 =====
        function toggleMenu(el) {
            var children = el.nextElementSibling;
            var isExpanded = el.classList.contains('expanded');
            if (isExpanded) {
                el.classList.remove('expanded');
                children.classList.remove('open');
            } else {
                el.classList.add('expanded');
                children.classList.add('open');
            }
        }

        function toggleSidebar() {
            var sidebar = document.getElementById('sidebar');
            var overlay = document.querySelector('.sidebar-overlay');
            sidebar.classList.toggle('open');
            overlay.classList.toggle('show');
        }

        function closeTab(el) {
            var tab = el.parentElement;
            tab.style.display = 'none';
        }

        // 顶部导航切换
        document.querySelectorAll('.nav-item').forEach(function(item) {
            item.addEventListener('click', function() {
                document.querySelectorAll('.nav-item').forEach(function(n) { n.classList.remove('active'); });
                this.classList.add('active');
            });
        });

        // 左侧子菜单切换
        document.querySelectorAll('.menu-child-item').forEach(function(item) {
            item.addEventListener('click', function() {
                document.querySelectorAll('.menu-child-item').forEach(function(n) { n.classList.remove('active'); });
                this.classList.add('active');
            });
        });

        // 初始化
        renderTable(mockData);

        // 批量解禁按钮权限
        if (userRole !== 'admin') {
            document.getElementById('batchBtn').disabled = true;
            document.getElementById('batchBtn').title = '您的角色无权批量解禁';
        }