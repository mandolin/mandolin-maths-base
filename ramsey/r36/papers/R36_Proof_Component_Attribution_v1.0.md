# R(3,6) 证明组件归属总账 V1.0
2026-12-15 UTC · 与中文综述 V1.0 配套 · 发布前持续更新

## 归属规则

这是逐组件而不是逐篇归属：对于整条证明、其中的子路线、前置引理、结构识别、关键恒等式、中间强制推导与收尾分别登记。P编号只是可追踪的组件ID，不是新增证明编号。每项保留原来源、关系、工作日期和证据限度。

| 标识 | 用法 |
|---|---|
| 已有 | 可定位的其他作者先行结果、相同机制或标准定理；注明作者出处。 |
| 标准 | 基础计数、容斥、握手等普适工具；不主张独立发现；能定位的相关先行应用另列。 |
| 相关 | 其他作者已有相似组件，尚不能判定逐步完全等价；注明重合处和差异。 |
| 独立 | 有可追溯的本项目研究推导，在已核查范围内暂未发现相同核心的更早公开工作；不是全球首创或公开优先权保证。对于其内部已知组件继续引用。 |
| 改写 | 已知论证的独立复现、严格化、解释性重述、入口/收尾替换；不要把已知整链标为原创。 |
| 待核 | 原证、原文、局部等价性或查重需要进一步验证，未获证据不能默认为原创。 |

**公开稿统一声明（中文）：** 本文尽可能在每种证法、每条子路线及各项实质中间推导处引证相关先行工作。文中标记为本研究独立发现的部分，仅表示有可追溯的独立研究记录，且在截至本文检索日期实际核查的公开文献、预印本及形式化资料中暂未发现更早的相同核心论证；不构成首次发现或绝对原创的断言。若发现更早或此前遗漏的相关成果，我们将及时在后续版本中补充引证、修正归属及有关表述，并记录变更。

**English:** We seek to acknowledge prior work for each proof, subargument, and substantive intermediate step. Components marked as independently developed in this work are supported by our research records; within the public literature, preprints and formalizations examined to date, we have not identified an earlier argument with the same central mechanism. This is a qualified statement, not a claim of first discovery or absolute originality. If earlier or previously overlooked relevant work is identified, we will promptly acknowledge it, revise the relevant attributions and claims in subsequent versions, and record the changes.

## 文献定位键（已取得的证据及限制）

- K64：G. Kéry 1964, Matematikai Lapok 15, 204–224；Radziszowski DS1及作者书目 https://old.sztaki.hu/~keri/Publications_en.pdf 确认定值，原稿未取得。
- GG55：Greenwood–Gleason 1955, Combinatorial relations and chromatic graphs, Can. J. Math. 7, 1–7；低阶Ramsey值的经典出处（书目及后续原始论文引文已核，本轮未逐页审原文）。
- GY68：Graver–Yackel, JCT 4 (1968), 125–175, https://doi.org/10.1016/S0021-9800(68)80038-9 。原论文OCR转录 https://www.academia.edu/34056506/Some_Graph_Theoretic_Results_Associated_with_Ramseys_Theorem ，实际核读Computations G,H,I,K（pp.131–134）。注意原文R按最大反例点数；影印版另须校读。
- S68：A. Sobczyk, Graph-colouring and combinatorial numbers, Can. J. Math. 20 (1968), 520–534, https://doi.org/10.4153/CJM-1968-054-x ，在线核读§1、§4、§6；Lemma 6.1、Theorem 6.2（pp.531–532）、Lemma 6.3、Theorem 6.4（pp.532–534）。原PDF https://www.cambridge.org/core/services/aop-cambridge-core/content/view/FC370E96DD9498C88986392F91FB40AA/S0008414X00051920a.pdf/graph-colouring-and-combinatorial-numbers.pdf 。
- C07：D. Cariolaro, On the Ramsey number R(3,6), AJC 37 (2007), 301–304，Claim 1–3及最后构型追边，https://ajc.maths.uq.edu.au/pdf/37/ajc_v37_p301.pdf （此前已核读页图；1999技术报告由该论文回溯，未单独核读）。
- K19：Oliver Krüger, On linear graph invariants related to Ramsey and edge numbers, Stockholm University PhD thesis (2019), Example 1.1.1 pp.21–23, §1.2 t₁≥0 p.23，https://www.diva-portal.org/smash/get/diva2:1359821/FULLTEXT01.pdf ，本轮核读PDF相关段落。其唯一极小图依赖的原始分类文献仍须核读。
- U20：A. Uzikov, Determining Triangle Ramsey Numbers (2020), §6–8，https://www.hse.ru/en/edu/vkr/366007639?vision=enabled 。当前证据为本项目2026-10-08原论文核读笔记，不假称本轮复得原PDF；已记下两处逻辑修补。
- Go59：A.W. Goodman, On sets of acquaintances and strangers at any party, Amer. Math. Monthly 66 (1959), 778–783, https://doi.org/10.2307/2310464 。书目与单色三角计数主题已核，尚未逐页定位本文所用等价公式。
- M17：McKay Ramsey graph catalogue https://users.cecs.anu.edu.au/~bdm/data/ramsey.html ，https://users.cecs.anu.edu.au/~bdm/data/r36_17.g6 ；十七点下界见证。Graver–Yackel Computation T、Sobczyk §4、Krüger Example 1.1.1另有十七点构造。七型完整分类参原目录及Radziszowski–Kreher出处，不能由目录本身推出独立理论分类。
- H2：MrSeizy https://github.com/lefttosolve2/open-math-agents/pull/1854 (2026-11-27 公开/合并)，https://github.com/lefttosolve2/open-math-agents/blob/main/proofs/RamseyNumbers.ramsey_number_three_six.R1.H2.lean ，blob 4ed86f62fb0dbe2b2d03f7b1b28ef11e0e13a854；canonical_impossible等。
- W：TheWaler https://github.com/lefttosolve2/open-math-agents/pull/660 (11-26公开合并)，H1 https://github.com/lefttosolve2/open-math-agents/pull/1319 (11-27合并)。四度归约、见证图等；H1完整代码曾遇429。
- Y：ysanatomic https://github.com/lefttosolve2/open-math-agents/pull/1699 (11-27合并)，形式化Cariolaro。
- O：Oceanswave https://github.com/lefttosolve2/open-math-agents/pull/163992 (11-30创建、12-07合并)，边数证书与H2复用；完整当前blob 132446f003a17a1fc23f2b2423f4848ece4b54e2。
- N：hrishikeshio https://github.com/lefttosolve2/open-math-agents/pull/240898 (12-09公开、未合并)，normalize_masks缺失标签分割论证。
- J：M. Kejriwal, Small Ramsey numbers in Lean, https://arxiv.org/abs/2612.04412 (v1 12-01，v2 12-05)，原始Lean https://github.com/mayankkejriwal/small-ramsey-lean/blob/main/SmallRamsey/RamseyR36.lean ，blob 41757296eab52a796f7557d968c04f454dee9590 ，exists_pair/private_adj/no_good。
- PI：Wang Mite, Two Short Proofs of the Upper Bound R(3,6)≤18, https://mandolin.github.io/mandolin-maths-base/ramsey/r36/two-short-proofs.html ，V1.1 2026-12-15，待审时冻结；预留2612.02300v1非确认公开号。
- A原稿：10月5日表提交7236db4e，11月1日表bca68722，详见host_source_extracts/00-阅读指南.md及文件来源与校验.tsv，具体原稿见各项。内部日期与本机Git提交证明内部研究轨迹，不等于可独立核验的公开发表日期。
- D：本项目原始《R36-十八点上界-详细理论分析.md》及五正则证明；还可见主机包03目录11月10日连续证明。

## 1 共用基础与已有完整方法（P01–P18）

| ID | 具体组件 | 归属及定位 |
|---|---|---|
| P01 | R(3,3)≤6的同色三角和R(3,4)≤9的奇偶度数证 | 已有/标准，GG55、GY68低阶工具、K19 Example 1.1.1；不主张经典定理或六点/九点手证原创。 |
| P02 | R(3,5)≤14的邻域递推 | 已有/标准，GG55；K19 Example 1.1.1同类直接证。 |
| P03 | 18点45边及五正则化：先窗4–5，再排4度根 | 已有，GY68 Computation I、S68 Thm6.2、C07 Claim1、K19例1.1.1。L2改写不需十三点唯一图；W/H1/O形式化归各作者。 |
| P04 | 13点无红三、无黑五必4正则；17点下界见证 | 已有，S68 Lemma6.1、GY68 Computation H，K19例1.1.1。M17、S68 §4、GY68 Computation T给下界；七型目录不计作新增上界。 |
| P05 | 黑边共红邻 λ=1或2；共同黑域6+λ | 已有，C07 Claim2前置、U20历史笔记；基本容斥/九点界用于排越界。 |
| P06 | 12黑邻分4一度8二度、20跨边 | 已有，C07 Claim2、GY68 K与S68 Lemma6.3以3/4度表述；不是A9/计数新证的原创点。 |
| P07 | 单标签、双标签不重复 | 已有，C07 Claim2、U20 §7；N、H2以标准化重述；A2单目标注入是同类禁团理由，实例需引用。 |
| P08 | 十五标签减去缺失1+2+2分割 | 已有/相关，C07 Claim2–3布局、U20 §7、H2、N normalize_masks；本项目此前独立获得等价布局，不作公共优先权结论。 |
| P09 | 五坐标辅助轮图（非原红图）与四单点红C4 | 已有，GY68 K/S68 Lem6.3确定C4，C07 Claim3、U20 §7给轮图/等价布局；A9用二元层另证C4。 |
| P10 | C07四组共享标签的五点核迫单单边，三组完美匹配 | 已有，Cariolaro Claim3及相关段；本项目10月25日三点共同黑域入口同族；Y形式化。 |
| P11 | w₁两组编号相交、最终第三共邻矛盾 | 已有，C07 pp.303–304，Y/zariuq实现；A1按Cariolaro归属。 |
| P12 | 八双标签各连一个单标签、双标签区2度及C8 | 已有，GY68 K边数分布、S68 Lem6.3分类、U20 §7的同族论证；A3和A6沿用；严格修补另记。 |
| P13 | 互补圈边点零共邻；U20局部计数修补 | 核心已有U20 §7，当前依2026-10-08笔记；本项目修补其余度取等及四度归约。改写/严格化，不申报核心首创；原PDF待复核。 |
| P14 | H2四组六点见证迫四条边、最后补黑六 | 已有，H2 canonical_impossible，四个显式集合见正文§6.1；与P52相关但不相同。 |
| P15 | 两私有点的公共余点强制红边、四共邻收尾 | 已有，J exists_pair/private_adj/no_good，§6.2；与H2共享强制机制。 |
| P16 | 将H2及J写成统一六点强制引理 | 改写，§6.3由本稿比较性重述，H2与J为源；不主张新引理优先权。 |
| P17 | 形式化正则归约：e≥45证书、四度点排除 | 已有，GY68计边框架；W/H1/O各实现。O复用H2完结，不新增完整机制。 |
| P18 | 形式化标准化、复用及状态 | 已有，H2、N、Y、J各按作者及原始代码；N未合并；当前未实际重建Lean。 |

## 2 红边根与黑边根容量（P19–P28）

| ID | 具体组件 | 归属及定位 |
|---|---|---|
| P19 | 用20跨边选择一度黑边，再以唯一共邻定红边 | 入口继承P05/P06；A7变体10月9日原稿/PI M的选根组织独立，未查到同一完整链的更早证据。 |
| P20 | 红边两侧4+4跨边匹配，恰3条、两未匹配点 | 独立，本项目A7 9月25日、10月9日、PI §3；使用已知共邻界及匹配基本工具，与C07的4边完美匹配区分。 |
| P21 | 余八点双向8=8覆盖/单向四点覆盖/显式黑六 | 独立，本项目A7、A7变体、PI §3；同机制两尾均注明，不以不同末行报多个独立发现。 |
| P22 | 一度黑边3+4+4+7分区及两块至少命中 | 独立研究组织A2图文原稿、PI §4；邻域分解及禁团要求是标准。 |
| P23 | 两块X线唯一目标与总容量8 | 同类单标签唯一性已有C07 Claim2；双团联合容量是A2独立研究的具体使用。 |
| P24 | X线红度需求、推出七点e≤6 | 独立，A2原稿/PI §4；七点极值本身见P26，不将容量结论与小核已知结论混为原创。 |
| P25 | C5⊔K2后选边端、三点黑团+五圈加辅助点到九点，再补黑六 | 独立，A2/PI §4；R(3,4)≤9为P01，C5⊔K2为P26；特定提升链尚未发现更早相同机制。 |
| P26 | 七点无红三无黑四e≥6，等号C5⊔K2；八点e≥10、度数2⁴3⁴ | 已有，GY68 Computation G(3)(4)、pp.131–132，S68 Lemma4.4相关；本稿直接小图证是重述。 |
| P27 | 十二点无红三无黑五20边、Red degree3/4、4/8分层 | 已有，GY68 G/H/K，S68 Lemma6.3，K19极小图BC4；不主张原创。 |
| P28 | 十二点余域删三度点：11−r≥10，跨层≤8，取等4/8/8 | 已有，GY68 K pp.133–134（由其Corollary2）；Sobczyk用小核相同边数预算。 |

## 3 全局计数与内部历史证明（P29–P43）

| ID | 具体组件 | 归属及定位 |
|---|---|---|
| P29 | 三点共同黑域容斥 t_ab+t_ac+t_bc−t_abc≤5及三边二度迫共同红邻 | 标准容斥+低阶界；R36应用有10月25日计数稿，原文来自用户带回的外来计数记录；不把其基本恒等式报为原创，精确先行R36使用待核。 |
| P30 | 45红、108黑、三角276及四团306；独立集/顶点关联 | 标准特化，握手、容斥、重复计数；Go59是单色三角的重要先行文献（具体原文等价式待定位）。不把这些计数对象本身归本研究原创。 |
| P31 | H=2J+3I−2A−A²、HA=J−I+H−P，交换迫P对称 | 独立，本项目9月24日《特殊度盘点-间接度配对与九点归约》§6–8；依赖P05–P12、标准邻接矩阵代数；暂未发现相同矩阵配对的早期文献。 |
| P32 | 九对红边对合PAP=A、构造九点4正则无三角商图、度数矛盾 | 独立，A5同一原稿；商图/对合为标准图论，特定全局配对机制未查见更早同链。 |
| P33 | 二度黑边红C4根、四个黑三团及两余点 | 独立组织，A4 9月13日原稿；共邻界、邻域禁红三为先行/标准。 |
| P34 | A4 QR黑的五圈逼边；QR红x=4+k取等、交错附件补黑六 | 独立，A4原稿两分支；P26等小核结论为已知。比A2容量分层不同；完整外部查重待深入。 |
| P35 | 红边8点共同黑域 e=4+q、双色边对936与36·6+72·10同时取等 | 独立，9月25日A8首稿5b00adf1、澄清5b63a7df；小核界P26与边数计数一般工具已知。暂未发现同一双色关联完整推导的更早文献。 |
| P36 | 七点域黑三10、八点域黑三12、每黑五十重计数1224/10矛盾 | 独立，A8原稿§4；计数一般工具标准。GY68红五圈不同对象；现阶段未见更早相同黑五端，不断言全球首次。 |
| P37 | 576条黑端点三红路径、e(U)=5λ−5+t、零余量与A8固定差360 | 10月25日用户带回计数稿，10月26日融合；等价于P35，标作A8的计数改写。具体三路径入口暂未查到更早同链，但保留源稿身份，不冒充主机新发现或新独立家族。 |
| P38 | 5C₅=Σ λt=936及18·52/5 | 936/5共同目标已有GY68 K；10月26日双根路径关联是本项目不同入口，恒等式本身为基础组合计数，不能把红五非整除整链称原创。 |
| P39 | C4/C8根黑四计数2+24+8=34，再18·34/5 | 本稿V0.2独立重建（12月15日），与A8黑五端一致数值，前置不同；依P09/P12与标准根关联。暂未见同分项早期文献，不冒称A8首稿。 |
| P40 | K4→K3→K2共同黑域容量及标签并集门槛 | 低阶Ramsey递推与容斥标准；A3对附件门槛的具体组织有原稿。其先行等价关系待比对，不能整段标原创。 |
| P41 | 恢复完整C4/C8核和附件，六个构型终端分支 | 核心结构已有S68 Lemma6.3、K19例1.1.1；A3长版局部配对与显式见证有内部图文，全部末端未逐支复核/查重。明确标相关及待核。 |
| P42 | 特殊AB共享红C4、双侧四行交错，z₀,z₂零共邻 | 9月26日A5变体修补稿独立具体链；共享P09/P12/P13，特殊邻点换根与S68/K19相关；原用户图存在两处错误，不称未经修补原图闭合。 |
| P43 | 36个红四圈、144/45选择三跨边 | P05/P06已知、一般红四圈计数标准；A7 9月25日特定选根结合P20/21独立，查重范围内未见更早同完整链。 |

## 4 子层计数与黑三角收尾（P44–P58）

| ID | 具体组件 | 归属及定位 |
|---|---|---|
| P44 | 逐边端点覆盖推出 e≥n−α，子层α≤k | 基本边数界明确见K19 §1.2 t₁≥0；覆盖/独立集关系是标准。标签层α≤k为禁团直接应用，不能冒称这一基本工具原创。 |
| P45 | 10个二元层24计点，推出E₁₁≥4 | 本项目9月30日A9二元三元短证独立入口；E₁₁=4本身已见GY68 K/S68。暂未见较早相同的标签层累计推法。 |
| P46 | 十个三元层（即10个三元子集）总边20、四加强层下界22 | 独立，A9原稿§4–5；P44标准工具，P09四圈已有。特定20<22组合在已核范围内未发现更早同机制。 |
| P47 | C4子集覆盖节省，e_T≥n_T+s_T−5，72−50=22 | 独立，10月26日三元层覆盖节省稿；标准点覆盖思想与P44，特定同根层加强未查见更早同链。 |
| P48 | 单根五圈标签乘积计权、52次关联；二元层作为前置 | 乘积及整除已有GY68 K pp.133–134；独立的是10月26日二元层入口P45，非全新的五圈证法。明确引用GY68，不把52/936归原创。 |
| P49 | 绕开九点工具先排5单标签（六双一三），从而4单8双 | 独立，10月26日六对红度无九点原稿；标签不重复及基本禁黑六思想已有P07。特定五单收尾未见相同更早文献。 |
| P50 | 六对坐标红度预算，四强对2+1+1、两弱对≥1，18>16 | 独立，同日六对红度原稿；局部禁形迫边与C07/H2/J等有关，共享通用思想应引用。特定加权端点累计未见较早同核心。 |
| P51 | 一度黑三角三骨架2K2/P4/C5、换根两次迫红和三共邻 | 独立具体组织A10a 10月5日正文，辅助轮图已有P08/09、六点见证通用机制与P14/15相关；三骨架与更早图分类等价性待进一步比对。 |
| P52 | A10b三个14黑边迫红、共邻上限迫EL黑、第四黑六 | 本项目10月5日原稿支持独立具体链；H2 11月27日与J 12月公开均有相近强制边机制。明确双方实际时间及不同点；不因内部早于公开即定公共优先。 |
| P53 | 不用标签，以180一度黑三角对108的覆盖保证三边二度、五圈及私有点分配 | 独立入口A11 10月5日；共邻界已有，后续收尾继承P52；先行S68/K19换根、Go59一般三角计数须注明相关性。 |
| P54 | 三点加权总账144>132 | 独立，本项目10月30日原稿；标准三点赋权思想；与P55同机制，不另报家族。 |
| P55 | 黑三角扣重：276总数、全二度≥72、252关联、48边对需求对36容量 | 独立，本项目10月30日完整图文/紧凑稿；276及4/8标签约束为标准/已知P30/P06–09，特定共端边对预算在已核范围未见更早同链。 |
| P56 | 十二点图3/4度及黑四外点至多双接，迫黑四全三度的具体引理 | 前者已有GY68/S68/K19；后者本项目11月6日R37单根稿第六节独立推导。K19的特定全三度四独立点选择与其结论相关，待比较。 |
| P57 | 把P56用于每根坐标的四红邻，内部四度点必落入某黑四矛盾 | 独立，本项目11月7日跨文稿替换段；依赖已知P03、P05、P27和本项目P56。不能把任何已知12点图性状当作免费新引理。 |
| P58 | 极小图BC4唯一性换根、由全三度红C4矛盾 | 已有，K19 Example 1.1.1 pp.21–23；与S68换根、A3/A5变体比较。原文引用的唯一性分类仍须核读；不另立本项目历史编号。 |

注：P46的“10个三元子集”指五坐标取三，共C(5,3)=10。P编号覆盖目前综述中实质推导模块，不表示已对每个旧稿每一行公式的出处穷尽核查。若将长附件表全文纳入正式稿，应拆分P41等，逐一落实每个分支证书的相近先行出处。

## 5 本轮检索与后续执行

- 查到Krüger 2019原PDF Example 1.1.1 与 §1.2；纠正A9基础不等式的归属，增加一条明确的外部极小图换根证明（不是历史A编号）。
- Graver–Yackel Computation G/H/I/K与Sobczyk Lemma6.1/6.3、Thm6.2/6.4实际核对。GY68红五圈计数绝不可当原创；A8黑五计数不同。Goodman书目已核，具体公式原页未核，不写成已核查原文。
- 另搜了R(3,6)的48/36、1224、20/22、匹配容量和共邻机制；联合搜索指定四AI数学库，沿用上一版实际索引版本（Source_Audit_20261215.md）。检索未检出相同机制不等于证明不存在。Erdős Problems仍受robots限制。未取得Kéry或Kalbfleisch的完整原稿；Uzikov原PDF、GY68影印版仍待补。
- 原主机附件的历史证书、完整图文、长六分支尚未逐行重新查重；后续优先补P31–36、P41–43、P46–57。若发现较早等价组件，应更新该条ledger、正文所有[Pxx]引用、摘要/比较表、英文版及以后第一篇修订版；同时保留历史内部独立发现事实，不抹去研究过程。
- Paper I当前冻结；没有修改网站、平台或仓库；V1.0未正式投稿。

## V1.0 定稿边界

沿用 P01–P58 的历史归属记录。英文正式稿以对应的 P 组索引逐节注明来源，A3 六个分支仍仅作历史介绍；正文未宣称全面形式验证。M/X 形式化另行维护，其余不要求逐一 Lean。文献继续查补时稳定沿用组件编号，并注明具体更正。
